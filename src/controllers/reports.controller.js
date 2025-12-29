"use strict";
const { response } = require("../utils/apiResponse");
const ReportsRepository = require("../repositories/reports.repository");
const ReportsService = require("../services/reports.service");
const reportsService = new ReportsService(new ReportsRepository());
const dateHelper = require("../utils/dateHelper");
const { IMAGE_SERVER } = require("../config/server.config");


module.exports.lowStockAlert = async (req, resp, next) => {
    try {
        const lowStockAlertQuery = await reportsService.lowStockAlert();
        const responseData = response(200, "Low Stock Successfully", lowStockAlertQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}

module.exports.SalesConsultantWiseReport = async (req, resp, next) => {
    try {
        const SalesConsultantWiseReportQuery = await reportsService.SalesConsultantWiseReport(req.query);
        const responseData = response(200, "Sales Consultant Wise Report Successfully", SalesConsultantWiseReportQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}



module.exports.SalesActivitySummary = async (req, resp, next) => {
    try {
        const SalesActivitySummaryQuery = await reportsService.SalesActivitySummary(req.query);
        const responseData = response(200, "Get Sales Activity Summary", SalesActivitySummaryQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}