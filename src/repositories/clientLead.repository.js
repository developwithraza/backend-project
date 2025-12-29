const httpContext = require("express-http-context");
const { ClientProfile, ClientLead, AdminProfile } = require("../modals");
const { defaultPagination, quotationStatus, dbStatus } = require("../utils/constants");
const mongoose = require("mongoose");
const badRequestError = require('../errors/badRequest.error');
class ClientLeadRepository {

    async isClientExist(req) {
        try {
            const filter = {
                $or: [
                    { mobileNo: req.mobileNo },
                    // { email: req.email }
                ]
            }
            const existQuery = await ClientProfile.exists(filter);
            return existQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewClientLead(req) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            if (!req.clientId) {
                const [insertQuery] = await ClientProfile.create(
                    [{
                        clientLeadTitle: req.clientLeadTitle,
                        companyName: req.companyName,
                        fullName: req.fullName,
                        email: req.email,
                        address: req.address,
                        mobileNo: req.mobileNo,
                        addedBy: loginDetails.loginId,
                        modifiedBy: loginDetails.loginId,
                    }],
                    { session }
                );
                if (!insertQuery._id) {
                    throw new Error("Client Profile Is Not Inserted");
                }
                req.clientId = insertQuery._id
            }
            const [insertQuery2] = await ClientLead.create(
                [{
                    leadId: req.leadId,
                    clientId: req.clientId,
                    segmentId: req.segmentId || null,
                    customTagId: req.customTagId || [],
                    clientLeadTitle: req.clientLeadTitle,
                    clientLeadDescription: req.clientLeadDescription || "",
                    companyName: req.companyName,
                    leadValue: req.leadValue || 0,
                    expectedClosedDate: req.expectedClosedDate || "N/A",
                    addedBy: loginDetails.loginId,
                    modifiedBy: loginDetails.loginId,
                    status: quotationStatus.inquiry,
                }],
                { session }
            )

            if (!insertQuery2._id) {
                throw new Error("Client Lead Is Not Inserted");
            }
            await session.commitTransaction();
            return insertQuery2;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }

    async clientList(req, resp) {
        try {
            const filter = {
                isActive: true
            }
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }

            if (req.searchData) {
                filter.$or = [
                    { fullName: { $regex: req.searchData, $options: "i" } },
                    { mobileNo: { $regex: req.searchData, $options: "i" } }
                ]
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $sort: descendingOrder
                },
                {
                    $skip: currentPage * itemsPerPage
                },
                {
                    $limit: itemsPerPage
                },
                {
                    "$lookup": {
                        "from": "crm_client_leads",
                        "let": { "clientId": "$_id" },
                        "pipeline": [
                            {
                                "$match": {
                                    "$expr": {
                                        "$and": [
                                            { "$eq": ["$clientId", "$$clientId"] },
                                            { "$eq": ["$isActive", true] }
                                        ]
                                    }
                                }
                            },
                            {
                                "$count": "leadCount"
                            }
                        ],
                        "as": "totalLeads"
                    }
                },
                {
                    "$lookup": {
                        "from": "crm_admin_profiles",
                        "localField": "addedBy",
                        "foreignField": "_id",
                        "as": "addedVia"
                    }
                },
                {
                    "$addFields": {
                        "addedVia": { "$arrayElemAt": ["$addedVia.fullName", 0] }
                    }
                },
                {
                    "$set": {
                        "totalLeads": { "$ifNull": [{ "$first": "$totalLeads.leadCount" }, 0] }
                    }
                },
                {
                    "$unset": "leadCount"
                },
                {
                    "$lookup": {
                        "from": "crm_orders",
                        "localField": "_id",
                        "foreignField": "clientId",
                        "as": "orders"
                    }
                },
                {
                    "$addFields": {
                        "numberOfOrders": { "$size": "$orders" }
                    }
                },
                {
                    "$unset": "orders"
                }
            ]

            const [fetchQuery, totalDocuments] = await Promise.all([
                ClientProfile.aggregate(aggregatePipeline),
                ClientProfile.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }

    async allClientList() {
        try {
            const filter = {
                isActive: true
            }
            const fetchQuery = await ClientProfile.find(filter).select("fullName mobileNo _id").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async clientLeadList() {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                isActive: true,
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_leads",
                        localField: "leadId",
                        foreignField: "_id",
                        as: "leadName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientProfile"
                    }
                },
                {
                    $lookup: {
                        from: "crm_segments",
                        localField: "segmentId",
                        foreignField: "_id",
                        as: "segmentName"
                    }
                },
                {
                    $addFields: {
                        leadName: {
                            $arrayElemAt: ["$leadName.leadName", 0]
                        },
                        fullName: {
                            $arrayElemAt: ["$clientProfile.fullName", 0]
                        },
                        mobileNo: {
                            $arrayElemAt: ["$clientProfile.mobileNo", 0]
                        },
                        segmentName: {
                            $arrayElemAt: ["$segmentName.segmentName", 0]
                        },
                        isAssigned: {
                            $arrayElemAt: ["$clientProfile.isAssigned", 0]
                        }
                    }
                },
                {
                    $lookup: {
                        from: "crm_custom_tags",
                        localField: "customTagId",
                        foreignField: "_id",
                        as: "customTag"
                    }
                },
                {
                    $addFields: {
                        customTagName: {
                            $map: {
                                input: "$customTag",
                                as: "tag",
                                in: "$$tag.customTagName"
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        leadId: 1,
                        leadName: 1,
                        isAssigned: 1,
                        clientLeadTitle: 1,
                        companyName: 1,
                        fullName: 1,
                        mobileNo: 1,
                        leadValue: 1,
                        // customTag: 1,
                        addedDate: 1,
                        customTagName: 1,
                        status: 1,
                    }
                }
            ]
            const fetchQuery = await ClientLead.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async isCutomTagOnClientLeadExist(clientLeadId, customTagIds) {
        try {
            const filter = {
                _id: clientLeadId,
                customTagId: { $in: customTagIds }
            }
            const existQuery = await ClientLead.exists(filter).lean();
            return existQuery;
        } catch (e) {
            throw e;
        }
    }


    async addCustomTagToLead(clientLeadId, body) {
        try {
            const filter = {
                _id: clientLeadId,
            }
            const update = {
                $push: {
                    customTagId: body.customTagId
                }
            };
            const options = {
                new: true
            }
            const updateQuery = await ClientLead.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateClientLeadStatus(clientLeadId, body) {
        try {
            const filter = {
                _id: clientLeadId
            }
            const update = {
                status: body.status
            }
            const options = {
                new: true
            }
            const updateQuery = await ClientLead.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async removeClientLeadCustomTag(clientLeadId, body) {
        try {
            const filter = {
                _id: clientLeadId,
            }
            const update = {
                $pull: {
                    customTagId: body.customTagId
                }
            };
            const options = {
                new: true
            }
            const updateQuery = await ClientLead.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async addNewClient(req, resp) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await ClientProfile.create({
                fullName: req.fullName,
                email: req.email,
                address: req.address,
                mobileNo: req.mobileNo,
                companyName: req.companyName,
                clientGstNo: req.clientGstNo,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,

            });
            insertQuery.save();
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }



    async editClientBankDetails(req) {
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                isActive: true,
                _id: req.clientId,
            };

            const update = {
                bankName: req.bankName,
                accountNo: req.accountNo,
                branchNo: req.branchNo,
                ifscCode: req.ifscCode,
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };
            const editClientBankDetailsQuery = await ClientProfile.findByIdAndUpdate(filter, update, options);
            return editClientBankDetailsQuery;
        } catch (e) {
            throw e;
        }
    }



    async assignLeadToSalesTeam(req) {
        try {
            const { leadId, salesTeamId } = req;

            const team = await AdminProfile.findOne({
                _id: salesTeamId,
                status: "ACTIVE",
                isActive: true
            });

            if (!team) {
                throw badRequestError("Sales Team not found");
            }

            const updatedLead = await ClientLead.findByIdAndUpdate(
                leadId,
                { assignedTo: salesTeamId, isAssigned: true },
                { new: true }
            );

            if (!updatedLead) {
                throw badRequestError("Lead not found");
            }

            return updatedLead;
        } catch (error) {
            throw error;
        }
    };


    async particularAssignLeadList(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                assignedTo: new mongoose.Types.ObjectId(loginDetails.loginId),
            };

            const aggregationPipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_leads",
                        localField: "leadId",
                        foreignField: "_id",
                        as: "leadName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientProfile"
                    }
                },
                {
                    $lookup: {
                        from: "crm_segments",
                        localField: "segmentId",
                        foreignField: "_id",
                        as: "segmentName"
                    }
                },
                {
                    $addFields: {
                        leadName: {
                            $arrayElemAt: ["$leadName.leadName", 0]
                        },
                        fullName: {
                            $arrayElemAt: ["$clientProfile.fullName", 0]
                        },
                        mobileNo: {
                            $arrayElemAt: ["$clientProfile.mobileNo", 0]
                        },
                        segmentName: {
                            $arrayElemAt: ["$segmentName.segmentName", 0]
                        }
                    }
                },
                {
                    $lookup: {
                        from: "crm_custom_tags",
                        localField: "customTagId",
                        foreignField: "_id",
                        as: "customTag"
                    }
                },
                {
                    $addFields: {
                        customTagName: {
                            $map: {
                                input: "$customTag",
                                as: "tag",
                                in: "$$tag.customTagName"
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        leadId: 1,
                        leadName: 1,
                        clientLeadTitle: 1,
                        companyName: 1,
                        fullName: 1,
                        mobileNo: 1,
                        leadValue: 1,
                        addedDate: 1,
                        customTagName: 1,
                        status: 1,
                    }
                }
            ];

            const fetchQuery = await ClientLead.aggregate(aggregationPipeline);
            return fetchQuery;

        } catch (err) {
            throw e;
        }
    }




    // async getFollowUpsByDate(req) {
    //     try {
    //         const loginDetails = httpContext.get('loginDetails');
    //         let { startDate, endDate } = req;

    //         const IST_OFFSET = 5.5 * 60 * 60 * 1000; // +5:30 offset in milliseconds

    //         if (!startDate || !endDate) {
    //             const now = new Date();
    //             const start = new Date(now);
    //             start.setHours(0, 0, 0, 0); // local midnight

    //             const end = new Date(now);
    //             end.setHours(23, 59, 59, 999); // local 11:59 PM

    //             startDate = start;
    //             endDate = end;
    //         } else {
    //             startDate = new Date(startDate);
    //             endDate = new Date(endDate);
    //             endDate.setHours(23, 59, 59, 999);
    //         }


    //         const leads = await ClientLead.aggregate([
    //             {

    //                 $addFields: {
    //                     followUps: {
    //                         $filter: {
    //                             input: "$followUps",
    //                             as: "f",
    //                             cond: {
    //                                 $and: [
    //                                     { $gte: ["$$f.followUpDate", startDate] },
    //                                     { $lte: ["$$f.followUpDate", endDate] }
    //                                 ]
    //                             }
    //                         }
    //                     }
    //                 }
    //             },
    //             {
    //                 $match: {
    //                     followUps: { $ne: [] }
    //                 }
    //             },
    //             {
    //                 $project: {
    //                     clientLeadTitle: 1,
    //                     senderMobile: 1,
    //                     followUps: 1
    //                 }
    //             },
    //             {
    //                 $sort: { "followUps.0.followUpDate": 1 }
    //             }
    //         ]);

    //         return leads;
    //     } catch (e) {
    //         throw e;
    //     }
    // }


    async getFollowUpsByDate(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            console.log(loginDetails, "loginDetails");
            let { startDate, endDate } = req;




            // Default to today if not provided
            if (!startDate || !endDate) {
                const now = new Date();
                const start = new Date(now);
                start.setHours(0, 0, 0, 0);

                const end = new Date(now);
                end.setHours(23, 59, 59, 999);

                startDate = start;
                endDate = end;
            } else {
                startDate = new Date(startDate);
                endDate = new Date(endDate);
                endDate.setHours(23, 59, 59, 999);
            }

            // Common condition for followUpDate
            const followUpDateCondition = {
                $and: [
                    { $gte: ["$$f.followUpDate", startDate] },
                    { $lte: ["$$f.followUpDate", endDate] }
                ]
            };

            // Match condition based on role
            let matchConditions = {
                $or: [
                    { modifiedDate: { $gte: startDate, $lte: endDate } },
                    { modifiedDate: { $exists: false } }
                ]
            };

            if (req.salesTeamId) {
                matchConditions = {
                    $and: [
                        matchConditions,
                        { modifiedBy: new mongoose.Types.ObjectId(req.salesTeamId) }
                    ]
                };
            }

            // 🔐 Restrict for non-admins (sales team)
            if (loginDetails?.roleName !== 'ADMIN') {
                matchConditions = {
                    $and: [
                        matchConditions,
                        { modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId) }
                    ]
                };
            }

            const leads = await ClientLead.aggregate([
                {
                    $match: matchConditions
                },
                {
                    $addFields: {
                        followUps: {
                            $filter: {
                                input: "$followUps",
                                as: "f",
                                cond: followUpDateCondition
                            }
                        }
                    }
                },
                {
                    $match: {
                        followUps: { $ne: [] }
                    }
                },
                {
                    $project: {
                        clientLeadTitle: 1,
                        senderMobile: 1,
                        followUps: 1,
                        modifiedBy: 1,
                    }
                },
                {
                    $sort: { "followUps.0.followUpDate": 1 }
                }
            ]);

            return leads;
        } catch (e) {
            throw e;
        }
    }






}

module.exports = ClientLeadRepository;