const httpContext = require("express-http-context");
const { Lead, ClientLead, ClientProfile, Quotation, AdminProfile, Order, Product, WareHouse, Supplier } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const { quotationStatus } = require('../utils/constants');
const axios = require("axios");
const mongoose = require('mongoose');
const DEFAULT_ADMIN_ID = new mongoose.Types.ObjectId("663b22b7aa4aece8f6c1a802");
const KEY = process.env.INDIAMART_KEY;
const commonHelper = require('../utils/commonHelper');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const BadRequestError = require('../errors/badRequest.error')
class LeadRepository {

    constructor() {
        this.startLeadFetching(); // Run on instantiation
    }

    async isLeadExist(leadName) {
        try {
            const filter = {
                leadName: leadName,
                isActive: true
            }
            const existsQuery = await Lead.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewLead(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Lead.create({
                leadName: req.leadName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            })
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async leadList(req) {
        try {
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }
            const filter = {
                isActive: true
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                Lead.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                Lead.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }


    async fetchIndiaMartLeads() {
        console.log("Hello");
        const url = `https://mapi.indiamart.com/wservce/crm/crmListing/v2/?glusr_crm_key=${KEY}`;
        const response = await axios.get(url);
        console.log(response, "response");
        if (response.data && response.data.RESPONSE) {
            return response.data.RESPONSE.map(lead => ({
                customTagId: [],
                subject: lead.SUBJECT || "IndiaMart Lead",
                queryMessage: lead.QUERY_MESSAGE || "",
                senderCompany: lead.SENDER_COMPANY || "Unknown Company",
                leadValue: 0,
                expectedClosedDate: null,
                senderName: lead.SENDER_NAME,
                senderMobile: lead.SENDER_MOBILE,
                senderEmail: lead.SENDER_EMAIL,
                senderCity: lead.SENDER_CITY,
                senderState: lead.SENDER_STATE,
                senderAddress: lead.SENDER_ADDRESS,
                receiverCatalog: lead.RECEIVER_CATALOG,
                queryTime: lead.QUERY_TIME,
                queryId: lead.UNIQUE_QUERY_ID,
                queryType: lead.QUERY_TYPE
            }));

        }
        throw new Error("Invalid response from IndiaMart API");
    }



    async getIndiaMartLeads() {
        try {
            const leads = await this.fetchIndiaMartLeads();

            // Check once before the loop if "IndiaMart" lead already exists
            let indiaMartLeadRecord = await this.isLeadExist("IndiaMart");
            // If not exist, then create once and reuse
            let leadData;
            if (!indiaMartLeadRecord) {
                leadData = await Lead.create({
                    leadName: "IndiaMart",
                    status: dbStatus.active,
                });
            } else {
                // Fetch existing Lead document if already exists
                leadData = await Lead.findOne({ leadName: "IndiaMart", isActive: true });
            }

            for (const indiaMartLead of leads) {

                const clientLead = await ClientLead.create({
                    leadId: leadData._id,
                    clientLeadTitle: indiaMartLead.subject || "IndiaMart Lead",
                    clientLeadDescription: indiaMartLead.queryMessage || "",
                    companyName: indiaMartLead.senderCompany || "IndiaMart Client",
                    expectedClosedDate: indiaMartLead.expectedClosedDate || 'N/A',
                    queryType: indiaMartLead.queryType,
                    queryTime: new Date(indiaMartLead.queryTime),
                    uniqueQueryId: indiaMartLead.queryId,
                    senderName: indiaMartLead.senderName,
                    senderMobile: indiaMartLead.senderMobile,
                    senderEmail: indiaMartLead.senderEmail,
                    subject: indiaMartLead.subject,
                    senderAddress: indiaMartLead.senderAddress,
                    senderCity: indiaMartLead.senderCity,
                    senderState: indiaMartLead.senderState,
                    queryMessage: indiaMartLead.queryMessage,
                    senderCompany: indiaMartLead.senderCompany,
                    status: quotationStatus.inquiry,
                });

                // 3. Check if client already exists
                const existingClient = await ClientProfile.findOne({
                    email: indiaMartLead.senderEmail
                });

                // 4. Create ClientProfile only if not already existing
                if (!existingClient) {
                    await ClientProfile.create({
                        clientLeadId: clientLead._id,
                        fullName: indiaMartLead.senderName,
                        address: `${indiaMartLead.senderCity}, ${indiaMartLead.senderState}`,
                        companyName: indiaMartLead.senderCompany || "",
                        mobileNo: indiaMartLead.senderMobile,
                        email: indiaMartLead.senderEmail || `noemail_${Date.now()}@gmail.com`,
                        addedBy: DEFAULT_ADMIN_ID,
                        modifiedBy: DEFAULT_ADMIN_ID,
                    });
                }
            }
            return { success: true };
        } catch (err) {
            console.error("Error while creating IndiaMart leads:", err.message);
            throw err;
        }
    }


    // ✅ Periodic fetch setup inside the class
    startLeadFetching() {
        const fetchLeads = async () => {
            try {
                await this.getIndiaMartLeads();
                console.log("IndiaMart leads fetched and stored.");
            } catch (err) {
                console.error("Failed to fetch IndiaMart leads:", err.message);
            }
        };

        setInterval(fetchLeads, 3600000); // Run every hour
        fetchLeads(); // Run once on app start
    }


    async clientLeadList(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const baseFilter = {
                isActive: true,
            };
            console.log(loginDetails, "loginDetails");
            const currentPage = req.currentPage && +req.currentPage - 1 || 0;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;

            if (req.searchData) {
                baseFilter.$or = [
                    { senderMobile: { $regex: req.searchData, $options: "i" } },
                    { senderCity: { $regex: req.searchData, $options: "i" } },
                    { senderState: { $regex: req.searchData, $options: "i" } },
                    { senderName: { $regex: req.searchData, $options: "i" } }
                ];
            }

            if (req.searchData) {
                const digitSearch = req.searchData.replace(/[^0-9]/g, "");
                baseFilter.$or = [
                    // Match senderMobile (normalized)
                    {
                        $expr: {
                            $regexMatch: {
                                input: {
                                    $replaceAll: {
                                        input: {
                                            $replaceAll: {
                                                input: {
                                                    $replaceAll: {
                                                        input: {
                                                            $replaceAll: {
                                                                input: "$senderMobile",
                                                                find: "+",
                                                                replacement: ""
                                                            }
                                                        },
                                                        find: "-",
                                                        replacement: ""
                                                    }
                                                },
                                                find: " ",
                                                replacement: ""
                                            }
                                        },
                                        find: "(",
                                        replacement: ""
                                    }
                                },
                                regex: new RegExp(digitSearch, "i")
                            }
                        }
                    },
                ];
            }

            if (loginDetails.roleName !== 'ADMIN') {
                // Default: Sales or other non-admin users only see their own leads or unassigned leads
                baseFilter.$or = [
                    { addedLeadBy: new mongoose.Types.ObjectId(loginDetails.loginId) },
                    { addedLeadBy: { $exists: false } }
                ];
            }



            if (loginDetails.roleName === "SalesManagement" && !req.sales) {
                // Add modifiedBy condition without removing addedLeadBy condition
                baseFilter.$and = [
                    { $or: baseFilter.$or || [] },   // Keep previous $or (ownership)
                    {
                        $or: [
                            { modifiedBy: null },
                            { modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId) }
                        ]
                    }
                ];
                delete baseFilter.$or; // Clean up since we moved it into $and
            }

            // if (loginDetails.roleName === "SalesManagement" && !req.sales) {
            //     baseFilter.$or = [
            //         { modifiedBy: null },
            //         { modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId) },
            //     ];
            // } else if (req.sales && loginDetails.roleName === 'ADMIN') {
            //     baseFilter.modifiedBy = new mongoose.Types.ObjectId(req.sales);
            // }

            if (req.leadCategory) {
                baseFilter.leadId = new mongoose.Types.ObjectId(req.leadCategory);
            }

            const statuses = ['INQUIRY', 'NEGOTIATION', 'LOST', 'WIN'];

            // 👉 Divide itemsPerPage among statuses
            const itemsPerStatus = Math.ceil(itemsPerPage / statuses.length);

            const allData = [];

            // 👉 Loop through statuses
            for (const status of statuses) {
                const pipeline = [
                    {
                        $match: {
                            ...baseFilter,
                            status: status
                        }
                    },
                    { $sort: { _id: -1 } },
                    { $skip: currentPage * itemsPerStatus },
                    { $limit: itemsPerStatus },
                    {
                        $lookup: {
                            from: "crm_admin_profiles",
                            localField: "modifiedBy",
                            foreignField: "_id",
                            as: "modifier"
                        }
                    },
                    {
                        $lookup: {
                            from: "crm_custom_tags",
                            localField: "customTagNameId",
                            foreignField: "_id",
                            as: "customTagName"
                        }
                    },
                    {
                        $lookup: {
                            from: "crm_leads",
                            localField: "leadId",
                            foreignField: "_id",
                            as: "leads"
                        }
                    },
                    { $unwind: "$leads" },
                    {
                        $lookup: {
                            from: "crm_admin_profiles",
                            localField: "addedLeadBy",
                            foreignField: "_id",
                            as: "addedLeadBy"
                        }
                    },
                    {
                        $unwind: {
                            path: "$addedLeadBy",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $project: {
                            leadName: "$leads.leadName",
                            // addedLeadBy:"$addedLeadBy.fullName",
                            addedLeadBy: {
                                $ifNull: ["$addedLeadBy.fullName", "$leads.leadName"]
                            },
                            clientLeadTitle: 1,
                            companyName: 1,
                            status: 1,
                            queryTime: 1,
                            queryType: 1,
                            uniqueQueryId: 1,
                            subject: 1,
                            senderEmail: 1,
                            senderMobile: 1,
                            senderName: 1,
                            queryMessage: 1,
                            senderState: 1,
                            senderCity: 1,
                            modifiedBy: 1,
                            leadId: 1,
                            isAssigned: 1,
                            addedLeadById: "$addedLeadBy._id",
                            customTagName: "$customTagName.customTagName",
                        }
                    }
                ];

                const result = await ClientLead.aggregate(pipeline);
                allData.push(...result);
            }

            // 👉 Calculate total pages based on max records
            const totalCounts = await Promise.all(
                statuses.map(status =>
                    ClientLead.countDocuments({ ...baseFilter, status })
                )
            );

            const totalPagesPerStatus = totalCounts.map(count =>
                Math.ceil(count / itemsPerStatus)
            );

            const totalPage = Math.max(...totalPagesPerStatus);

            return { data: allData, totalPage };

        } catch (e) {
            throw e;
        }
    }



    async addCustomLead(customData) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            console.log(loginDetails, "loginDetails")
            let leadData = await Lead.findOne({ leadName: "Manual Lead", status: dbStatus.active });



            if (!leadData) {
                leadData = await Lead.create({
                    leadName: "Manual Lead",
                    status: dbStatus.active,
                });
            }

            const customLeadQueryData = await ClientLead.create({
                leadId: leadData._id,
                clientLeadTitle: customData.clientLeadTitle || "Manual Lead",
                clientLeadDescription: customData.clientLeadDescription || "",
                companyName: customData.companyName || "Custom Company",
                expectedClosedDate: customData.expectedClosedDate || 'N/A',
                queryType: customData.queryType || null,
                queryTime: customData.queryTime ? new Date(customData.queryTime) : new Date(),
                uniqueQueryId: commonHelper.generateUniqueQueryId() || null,
                senderName: customData.senderName,
                senderMobile: customData.senderMobile,
                senderEmail: customData.senderEmail,
                senderAddress: customData.senderAddress,
                senderCity: customData.senderCity,
                senderState: customData.senderState,
                status: quotationStatus.inquiry,
                customTagNameId: customData.customTagNameId,
                addedLeadBy: loginDetails.loginId
            });


            await ClientProfile.create({
                fullName: customData.senderName,
                address: customData.senderAddress,
                companyName: customData.companyName,
                mobileNo: customData.senderMobile,
                email: customData.senderEmail,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
                status: dbStatus.active,
                isActive: true
            });

            return customLeadQueryData;
        } catch (err) {
            console.error("Error while adding custom lead:", err.message);
            throw err;
        }
    }


    async getLeadDetailsById(req) {
        try {
            const filter = {
                isActive: true,
                _id: new mongoose.Types.ObjectId(req.clientLeadId)
            };

            const aggregationPipelin = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_leads",
                        localField: "leadId",
                        foreignField: "_id",
                        as: "lead"
                    }
                },
                {
                    $unwind: "$lead"
                },
                {
                    $lookup: {
                        from: "crm_custom_tags",
                        localField: "customTagNameId",
                        foreignField: "_id",
                        as: "customTagName"
                    }
                },
                {
                    $project: {
                        leadName: "$lead.leadName",
                        clientLeadTitle: 1,
                        clientLeadDescription: 1,
                        companyName: 1,
                        expectedClosedDate: 1,
                        queryType: 1,
                        senderName: 1,
                        senderMobile: 1,
                        senderEmail: 1,
                        senderAddress: 1,
                        senderCity: 1,
                        senderState: 1,
                        status: 1,
                        queryTime: 1,
                        addedDate: 1,
                        isCallConnected: 1,
                        remarks: 1,
                        followUps: 1,
                        customTagName: "$customTagName.customTagName",
                    }
                }
            ];
            const leadDetailsQuery = await ClientLead.aggregate(aggregationPipelin);
            return leadDetailsQuery.length > 0 ? leadDetailsQuery[0] : leadDetailsQuery;

        } catch (e) {
            throw e;
        }
    }



    async updateLeadTags(req) {
        try {
            const { clientLeadId, customTagNameId } = req;

            const filter = {
                isActive: true,
                _id: new mongoose.Types.ObjectId(clientLeadId),
            };

            const update = {
                $addToSet: {
                    customTagNameId: new mongoose.Types.ObjectId(customTagNameId)
                },
                $set: {
                    modifiedDate: new Date()
                }
            };
            const updatedLead = await ClientLead.findOneAndUpdate(filter, update, { new: true });

            return updatedLead;
        } catch (e) {
            throw e;
        }
    }


    async removeLeadTag(req) {
        try {
            const leadId = req.clientLeadId;
            const indexToRemove = parseInt(req.index); // index from frontend

            // Step 1: Unset the element at given index
            const unsetResult = await ClientLead.updateOne(
                { _id: new mongoose.Types.ObjectId(leadId) },
                {
                    $unset: {
                        [`customTagNameId.${indexToRemove}`]: 1
                    }
                }
            );

            // Step 2: Pull null values (resulting from unset)
            const updatedLead = await ClientLead.findOneAndUpdate(
                { _id: new mongoose.Types.ObjectId(leadId) },
                {
                    $pull: { customTagNameId: null },
                    $set: { modifiedDate: new Date() }
                },
                { new: true }
            );

            return updatedLead;
        } catch (e) {
            throw e;
        }
    }



    async inActiveLeadList(req) {
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                isActive: true,
                _id: req.leadListId,
            };
            const lead = await Lead.findById(req.leadListId);
            // 2. Check if leadName is one of the protected system leads
            const protectedLeadNames = ["IndiaMart", "Facebook", "Google"];
            if (protectedLeadNames.includes(lead.leadName)) {
                throw new BadRequestError(`Cannot deactivate system-generated lead like ${lead.leadName}.`);
            }

            const update = {
                isActive: false,
                modifiedBy: loginDetails.loginId,
            };
            const options = { new: true };
            const inActiveLeadListQuery = await Lead.findByIdAndUpdate(filter, update, options);
            return inActiveLeadListQuery;
        } catch (e) {
            throw e;
        }
    }



    async updateLeadDetails(req) {
        try {
            console.log(req, "req");
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                _id: req.clientLeadId,
            };

            const followUpEntry = {
                isCallConnected: req.isCallConnected,
                followUpDate: req.followUpDate,
                remarks: req.remarks,
            };

            const update = {
                $push: { followUps: followUpEntry },
                $set: { modifiedBy: loginDetails.loginId },
                modifiedDate: new Date(),
            };

            console.log(update, "Update");
            const options = { new: true };

            const updatedLead = await ClientLead.findOneAndUpdate(filter, update, options);
            return updatedLead;

        } catch (e) {
            throw e;
        }
    }


    async getReport({ date, month }) {
        try {

            let clientLeadMatch = { addedDate: { $ne: null } };
            let quotationMatch = { isQuotationShared: true };

            let isMonthly = false;

            if (date) {
                // Check if format is YYYY-MM (monthly) or YYYY-MM-DD (daily)
                const isMonthFormat = /^\d{4}-\d{2}$/.test(date);
                isMonthly = isMonthFormat;

                if (isMonthFormat) {
                    // MONTHLY
                    const start = new Date(`${date}-01`);
                    const end = new Date(start);
                    end.setMonth(end.getMonth() + 1);

                    clientLeadMatch.addedDate = { $gte: start, $lt: end };
                    quotationMatch.createdAt = { $gte: start, $lt: end };
                } else {
                    // DAILY
                    const start = new Date(date);
                    const end = new Date(date);
                    end.setDate(end.getDate() + 1);

                    clientLeadMatch.addedDate = { $gte: start, $lt: end };
                    quotationMatch.createdAt = { $gte: start, $lt: end };
                }
            }

            const format = isMonthly ? "%Y-%m" : "%Y-%m-%d";


            const leadReport = await ClientLead.aggregate([
                { $match: clientLeadMatch },
                {
                    $group: {
                        _id: {
                            period: { $dateToString: { format, date: "$addedDate" } }
                        },
                        totalLeads: { $sum: 1 },
                        totalSale: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "WIN"] }, 1, 0]
                            }
                        },
                        dialCall: {
                            $sum: {
                                $cond: [{ $eq: ["$isCallConnected", false] }, 1, 0]
                            }
                        },
                        callConnected: {
                            $sum: {
                                $cond: [{ $eq: ["$isCallConnected", true] }, 1, 0]
                            }
                        },
                        remarks: { $push: "$remarks" },
                        followUps: { $push: "$followUps" },
                        mobileNumbers: { $addToSet: "$senderMobile" }
                    }
                }
            ]);

            const quotationReport = await Quotation.aggregate([
                { $match: quotationMatch },
                {
                    $group: {
                        _id: {
                            period: { $dateToString: { format, date: "$createdAt" } }
                        },
                        quotationsShared: { $sum: 1 },
                        totalAmount: { $sum: { $ifNull: ["$totalAmount", 0] } }
                    }
                }
            ]);

            const reportMap = new Map();

            for (const item of leadReport) {
                reportMap.set(item._id.period, {
                    _id: { period: item._id.period },
                    totalLeads: item.totalLeads,
                    totalSale: item.totalSale,
                    dialCall: item.dialCall,
                    callConnected: item.callConnected,
                    quotationsShared: 0,
                    remarks: item.remarks.join('; '),
                    followUps: item.followUps.join('; '),
                    mobileNumbers: item.mobileNumbers.join(', ')
                });
            }

            for (const item of quotationReport) {
                const existing = reportMap.get(item._id.period) || {
                    _id: { period: item._id.period },
                    totalLeads: 0,
                    totalSale: 0,
                    dialCall: 0,
                    callConnected: 0,
                    quotationsShared: 0,
                    remarks: '',
                    followUps: '',
                    mobileNumbers: '',
                };
                existing.quotationsShared = item.quotationsShared;
                reportMap.set(item._id.period, existing);
            }

            const mergedReport = Array.from(reportMap.values()).sort((a, b) =>
                b._id.period.localeCompare(a._id.period)
            );

            // === Generate Excel ===
            const excelColumneName = [
                "Period", "Total Leads", "Total Sales", "Dial Call", "Call Connected", "Quotations Shared", "Remarks", "Mobile Number", "Follow Ups"
            ];
            const keysToExtract = [
                "period", "totalLeads", "totalSale", "dialCall", "callConnected", "quotationsShared", "remarks", "mobileNumber", "followUps"
            ];


            // Flatten objects (to handle _id.period, etc.)
            const flatten = obj => ({
                "period": obj._id.period,
                totalLeads: obj.totalLeads,
                totalSale: obj.totalSale,
                dialCall: obj.dialCall,
                callConnected: obj.callConnected,
                quotationsShared: obj.quotationsShared,
                remarks: obj.remarks,
                mobileNumber: obj.mobileNumbers,
                followUps: obj.followUps,

            });

            const dataForExcel = mergedReport.map(flatten);

            const generateFileName = `report_${Date.now()}.xlsx`;
            const folderName = "excel-reports";
            const filePath = path.join(__dirname, `../public/${folderName}/${generateFileName}`);
            const excelSheetName = "Report";

            console.log(filePath);

            // Ensure the directory exists
            fs.mkdirSync(path.dirname(filePath), { recursive: true });

            const excelUrl = await commonHelper.exportExcelGenerateUrl(
                excelColumneName,
                dataForExcel,
                excelSheetName,
                filePath,
                Object.keys(flatten(mergedReport[0] || {})),
                generateFileName,
                folderName
            );

            return {
                reportType: isMonthly ? "monthly" : "daily",
                report: mergedReport,
                excelUrl
            };
        } catch (error) {
            throw error;
        }
    }



    async salesTelercallerList() {
        try {

            const filter = {
                roleId: '68187d2f3eb42eb4f0243fdc'
            };

            const salesTelercallerListQuery = await AdminProfile.find(filter).select("_id fullName roleId");
            return salesTelercallerListQuery;
        } catch (e) {
            throw e;
        }
    }


    async allLeadList() {
        try {
            const filter = {
                isActive: true,
            }
            const allLeadListQuery = await Lead.find(filter).select("_id leadName");
            return allLeadListQuery;
        } catch (e) {
            throw e;
        }
    }


    async uploadClientExcel(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const excelFile = req.files?.excelFile;
            if (!excelFile) {
                throw new Error("Excel file not found. Please upload a file using the key 'excelFile'.");
            }

            const folderName = "excels";
            const directoryPath = path.join(__dirname, "../public", folderName);

            if (!fs.existsSync(directoryPath)) {
                fs.mkdirSync(directoryPath, { recursive: true });
            }

            const fileExtension = path.extname(excelFile.name).toLowerCase();
            const fileName = `${Date.now()}${fileExtension}`;
            const relativePath = path.join(folderName, fileName);
            const absolutePath = path.join(directoryPath, fileName);

            await excelFile.mv(absolutePath); // Save Excel file
            const workbook = XLSX.readFile(absolutePath);
            const sheetName = workbook.SheetNames[0];
            const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

            const clients = data.map(item => ({
                fullName: item.fullName || "NA",
                address: item.address || "NA",
                companyName: item.companyName || "NA",
                mobileNo: item.mobileNo || "NA",
                email: item.email || "NA",
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            }));

            const insertedClients = await ClientProfile.insertMany(clients);
            fs.unlinkSync(absolutePath);
            return insertedClients;
        } catch (e) {
            throw e;
        }
    }



    async modifiedLeadsCountByUser(req) {
        try {
            const matchStage = { isActive: true };

            const pipeline = [
                { $match: matchStage },
                {
                    $group: {
                        _id: "$modifiedBy",
                        leadCount: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "_id",
                        foreignField: "_id",
                        as: "modifier"
                    }
                },
                {
                    $unwind: {
                        path: "$modifier",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        _id: 0,
                        modifiedById: "$_id",
                        assignBy: "$modifier.fullName",
                        leadCount: 1
                    }
                }
            ];

            // Add $match for search after projection
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        assignBy: { $regex: req.searchData, $options: "i" }
                    }
                });
            }

            const result = await ClientLead.aggregate(pipeline);

            const updatedResult = result.map(item => ({
                leadCount: item.leadCount,
                assignBy: item.assignBy || "Not Assigned"
            }));

            return { details: updatedResult };
        } catch (e) {
            throw e;
        }
    }


    async adminAnalytics() {
        try {
            const filter = {
                isActive: true
            };

            // Run both countDocuments queries in parallel
            const [totalClients, totalLeads, totalOrders, totalProducts, totalQuotations, totalWarehouse, totalSupplier] = await Promise.all([
                ClientProfile.countDocuments(filter),
                ClientLead.countDocuments(filter),
                Order.countDocuments(filter),
                Product.countDocuments(filter),
                Quotation.countDocuments(filter),
                WareHouse.countDocuments(filter),
                Supplier.countDocuments(filter),
            ]);

            return { totalClients, totalLeads, totalOrders, totalProducts, totalQuotations, totalWarehouse, totalSupplier };

        } catch (e) {
            throw e;
        }
    }



    async conversionRatesLeadToSale() {
        try {
            const filter = {
                isActive: true
            };

            const statusCounts = await ClientLead.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]);

            const result = { WIN: 0, LOST: 0, NEGOTIATION: 0, INQUIRY: 0 };

            statusCounts.forEach(item => {
                if (result.hasOwnProperty(item._id)) {
                    result[item._id] = item.count;
                }
            });

            // Convert object to array of key-value pairs
            const formatted = Object.entries(result).map(([key, value]) => ({ key, value }));
            return formatted;
        } catch (e) {
            throw e;
        }
    }


    //Sales Dashboard

    async recentModifiedLeads() {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            const assignedFilter = {
                isActive: true,
                modifiedBy: userId
            };

            // Last 10 modified client leads
            const recentModifiedLeads = await ClientLead.find(assignedFilter).select("_id senderName senderMobile senderEmail status companyName addedDate")
                .sort({ updatedAt: -1 })
                .limit(10);

            return {
                recentModifiedLeads: recentModifiedLeads
            };
        } catch (e) {
            throw e;
        }
    }


    async salesCountAnalytics() {
        try {

            const loginDetails = httpContext.get('loginDetails');
            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            // Filters
            const baseFilter = {
                isActive: true,
                addedBy: userId
            };

            const assignedFilter = {
                isActive: true,
                modifiedBy: userId
            };

            const convertedFilter = {
                isActive: true,
                modifiedBy: userId,
                status: "WIN"
            };


            const [assignedLeadsCount, convertedLeadsCount, totalOrders, deliveredOrders, totalQuotations, totalSharedQuotations] = await Promise.all([
                ClientLead.countDocuments(assignedFilter),
                ClientLead.countDocuments(convertedFilter),
                Order.countDocuments(baseFilter),
                Order.countDocuments({ ...baseFilter, status: "DELIVERED" }),
                Quotation.countDocuments(baseFilter),
                Quotation.countDocuments({ ...baseFilter, isQuotationShared: true })
            ]);

            return {
                assignedLeads: assignedLeadsCount,
                convertedLeads: convertedLeadsCount,
                totalOrders: totalOrders,
                deliveredOrders: deliveredOrders,
                totalQuotations: totalQuotations,
                totalSharedQuotations: totalSharedQuotations,
            };

        } catch (e) {
            throw e;
        }
    }




    // async editClientGst(req) {
    //     try {
    //         const filter = {
    //             isActive: true,
    //             _id: req.clientId
    //         };

    //         const update = {
    //             clientGstNo: req.clientGstNo,
    //             fullName: req.fullName,
    //             address: req.address,
    //             companyName: req.companyName,
    //             mobileNo: req.mobileNo,
    //         }
    //         const options = { new: true };
    //         const editClientGstQuery = await ClientProfile.findByIdAndUpdate(filter, update, options);
    //         return editClientGstQuery;
    //     } catch (e) {
    //         throw e;
    //     }
    // }

    async editClientGst(req) {
        try {
            // 1. Update ClientProfile
            const filter = { _id: req.clientId, isActive: true };
            const update = {
                clientGstNo: req.clientGstNo,
                fullName: req.fullName,
                address: req.address,
                companyName: req.companyName,
                mobileNo: req.mobileNo,
            };
            const options = { new: true };

            const updatedClientProfile = await ClientProfile.findOneAndUpdate(filter, update, options);

            if (!updatedClientProfile) {
                throw new Error("ClientProfile not found or inactive");
            }

            // 2. If clientLeadId exists, also update ClientLead
            if (updatedClientProfile.clientLeadId) {
                const clientLeadUpdate = {
                    senderName: req.fullName,       // ✅ update senderName to new fullName
                    senderMobile: req.mobileNo,     // (optional) keep mobile in sync
                    senderCompany: req.companyName, // (optional) keep company in sync
                    senderAddress: req.address      // (optional) keep address in sync
                };

                await ClientLead.findByIdAndUpdate(updatedClientProfile.clientLeadId, clientLeadUpdate);
            }

            return updatedClientProfile;

        } catch (e) {
            console.error("Error editing client GST:", e.message);
            throw e;
        }
    }



    async inActiveClientLead(req) {
        try {
            const filter = {
                isActive: true,
                _id: req.clientLeadId
            };
            const update = {
                isActive: false,
            };

            const options = { new: true };
            const inActiveClientLeadQuery = await ClientLead.findByIdAndUpdate(filter, update, options);
            return inActiveClientLeadQuery;
        } catch (e) {
            throw e;
        }
    }









}


module.exports = LeadRepository;