"use strict";

const ConflictError = require("../errors/conflict.error");
const dateHelper = require("../utils/dateHelper");


class reports {

    constructor(reportsRepository) {
        this.reportsRepository = reportsRepository;
    }

    async lowStockAlert() {
        try {
            const lowStockAlertQuery = await this.reportsRepository.lowStockAlert();
            return lowStockAlertQuery;
        } catch (e) {
            throw e;
        }
    }

    async SalesConsultantWiseReport(req) {
        try {
            const SalesConsultantWiseReportQuery = await this.reportsRepository.SalesConsultantWiseReport(req);
            return SalesConsultantWiseReportQuery;
        } catch (e) {
            throw e;
        }
    }


    async SalesActivitySummary(req) {
        try {
            const SalesActivitySummaryQuery = await this.reportsRepository.SalesActivitySummary(req);
            return SalesActivitySummaryQuery;
        } catch (e) {
            throw e;
        }
    }

}
module.exports = reports;