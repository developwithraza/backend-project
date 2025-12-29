const { Inventory, ClientLead, TransactionLog, Quotation } = require("../modals");
const httpContext = require("express-http-context");
const commonHelper = require("../utils/commonHelper");
const { quotationStatus, defaultPagination, invoiceStatus } = require("../utils/constants");
const mongoose = require('mongoose');
const BadRequestError = require('../errors/badRequest.error');
const { http } = require("winston");
const path = require('path');
const fs = require('fs');

class reports {


    async lowStockAlert() {
        try {
            const inventoryList = await Inventory.find({
                isActive: true,
                status: "ACTIVE",
            }).populate('productId', 'productName');

            const reportData = [];

            for (const item of inventoryList) {
                const itemName = item.productId?.productName || "Unknown";
                let remarks = "Stock sufficient";

                if (item.totalStock === 0) {
                    remarks = "Out of Stock";
                } else if (item.totalStock < item.reOrderLevel) {
                    remarks = "Need to reorder";
                }

                reportData.push({
                    itemName,
                    currentStock: item.totalStock,
                    reorderLevel: item.reOrderLevel,
                    remarks
                });
            }




            // Step 3: Excel settings
            const excelColumnNames = ['Item Name', 'Current Stock', 'Reorder Level', 'Remarks'];
            const keysToExtract = ['itemName', 'currentStock', 'reorderLevel', 'remarks'];
            const excelSheetName = 'Low Stock Alert';

            // Step 4: File path and name
            const generateFileName = `low_stock_alert_${Date.now()}.xlsx`;
            const folderName = 'excel-reports';
            const filePath = path.join(__dirname, `../public/${folderName}/${generateFileName}`);

            // Ensure the folder exists
            fs.mkdirSync(path.dirname(filePath), { recursive: true });

            // Step 5: Generate Excel file using your helper
            const excelUrl = await commonHelper.exportExcelGenerateUrl(
                excelColumnNames,
                reportData,
                excelSheetName,
                filePath,
                keysToExtract,
                generateFileName,
                folderName
            );

            // Step 6: Return report and download link
            return { excelUrl };

        } catch (error) {
            throw error;
        }
    }



    async SalesConsultantWiseReport(req, res) {
        try {
            const { startDate, endDate } = req;
            const salesId = req.salesId;

            const matchStage = { modifiedBy: new mongoose.Types.ObjectId(salesId) };

            if (startDate && endDate) {
                matchStage["followUps.followUpDate"] = {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate),
                };
            }

            const pipeline = [
                { $match: matchStage },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "modifiedBy",
                        foreignField: "_id",
                        as: "SalesTeamProfile"
                    }
                },
                { $unwind: { path: "$SalesTeamProfile", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: 0,
                        clientName: "$senderName",
                        followUps: 1,
                        consultantName: "$SalesTeamProfile.fullName",
                        consultantEmail: "$SalesTeamProfile.email",
                        consultantMobile: "$SalesTeamProfile.mobile",
                    }
                }
            ];

            const leads = await ClientLead.aggregate(pipeline);
            const reportData = [];

            for (const lead of leads) {
                const { clientName, followUps } = lead;

                if (followUps && followUps.length) {
                    for (const followUp of followUps) {
                        reportData.push({
                            date: followUp.followUpDate ? new Date(followUp.followUpDate).toLocaleDateString() : "",
                            clientName: clientName || "",
                            contactType: followUp.isCallConnected ? "Phone Call" : "Not Connected",
                            purpose: "Follow-up", // default or static since not in DB
                            outcome: "Interested", // or infer from remarks
                            nextFollowUp: "", // not available
                            notes: followUp.remarks || ""
                        });

                    }
                }
            }

            // Excel settings
            const excelColumnNames = [
                "Date",
                "Client Name",
                "Contact Type",
                "Purpose",
                "Outcome",
                "Notes"
            ];
            const keysToExtract = [
                "date",
                "clientName",
                "contactType",
                "purpose",
                "outcome",
                "notes"
            ];

            const excelSheetName = "Sales Consultant Report";
            const generateFileName = `sales_consultant_report_${Date.now()}.xlsx`;
            const folderName = "excel-reports";
            const filePath = path.join(__dirname, `../public/${folderName}/${generateFileName}`);

            // Ensure the folder exists
            fs.mkdirSync(path.dirname(filePath), { recursive: true });

            // Generate Excel file
            const excelUrl = await commonHelper.exportExcelGenerateUrl(
                excelColumnNames,
                reportData,
                excelSheetName,
                filePath,
                keysToExtract,
                generateFileName,
                folderName
            );

            // Return download link
            return { excelUrl };

        } catch (error) {
            console.error("Error generating sales consultant report:", error);
            throw error;
        }
    }





   async SalesActivitySummary(req) {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        const [leads, quotation, transaction] = await Promise.all([
            ClientLead.find({ modifiedDate: { $gte: today, $lt: tomorrow } }).lean(),
            Quotation.find({ updatedAt: { $gte: today, $lt: tomorrow } }).lean(),
            TransactionLog.find({ modifiedDate: { $gte: today, $lt: tomorrow } }).lean()
        ]);

        let newLeadContacted = 0;
        let followups = 0;
        let calls = 0;
        let dealClosed = 0;
        let QuotesSent = 0;
        let totalSalesOfDay = 0;

        leads.forEach(lead => {
            newLeadContacted++;

            if (Array.isArray(lead.followUps) && lead.followUps.length > 0) {
                followups++;
                calls += lead.followUps.filter(f => f.isCallConnected === true).length;
            }

            if (lead.status === 'WIN') {
                dealClosed++;
            }
        });

        quotation.forEach(q => {
            if (q.isQuotationShared === true) {
                QuotesSent++;
            }
        });

        transaction.forEach(txn => {
            if (txn.message) {
                const match = txn.message.match(/total ₹?([\d,]+)/i);
                if (match && match[1]) {
                    const amount = parseFloat(match[1].replace(/,/g, ''));
                    totalSalesOfDay += amount;
                }
            }
        });

        // Prepare data for Excel
        const reportData = [
            {
                date: today.toLocaleDateString(),
                newLeadContacted,
                followups,
                calls,
                QuotesSent,
                dealClosed,
                totalSalesOfDay
            }
        ];

        const excelColumnNames = [
            "Date",
            "New Leads Contacted",
            "Follow-ups Made",
            "Client Meetings / Calls",
            "Quotes Sent",
            "Deals Closed",
            "Total Sales of the Day"
        ];

        const keysToExtract = [
            "date",
            "newLeadContacted",
            "followups",
            "calls",
            "QuotesSent",
            "dealClosed",
            "totalSalesOfDay"
        ];

        const excelSheetName = "Sales Activity Summary";
        const generateFileName = `sales_activity_summary_${Date.now()}.xlsx`;
        const folderName = "excel-reports";
        const filePath = path.join(__dirname, `../public/${folderName}/${generateFileName}`);

        // Ensure folder exists
        fs.mkdirSync(path.dirname(filePath), { recursive: true });

        // Generate Excel
        const excelUrl = await commonHelper.exportExcelGenerateUrl(
            excelColumnNames,
            reportData,
            excelSheetName,
            filePath,
            keysToExtract,
            generateFileName,
            folderName
        );

        return {excelUrl};

    } catch (err) {
        throw err;
    }
}




};

module.exports = reports;