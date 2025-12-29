"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const dateHelper = require("../utils/dateHelper");
const ConflictError = require("../errors/conflict.error");

class LeadService {
    constructor(leadRepository) {
        this.leadRepository = leadRepository;
    }

    async addNewLead(req, resp) {
        try {
            const isLeadExist = await this.leadRepository.isLeadExist(req.leadName);
            if (isLeadExist) {
                throw new ConflictError("Category Name Already Exist", { data: req.leadName });
            }
            const insertNewLead = await this.leadRepository.addNewLead(req);
            return { _id: insertNewLead._id };
        } catch (e) {
            throw e;
        }
    }


    async leadList(req, resp) {
        try {
            const getLeadList = await this.leadRepository.leadList(req);
            getLeadList.data = getLeadList.data.map(lead => ({
                ...lead,
                addedDate: dateHelper.getDateInSlash(lead.addedDate)
            }))
            return getLeadList;
        } catch (e) {
            throw e;
        }
    }

    async getIndiaMartLeads() {
        try {
            const getLeadList = await this.leadRepository.getIndiaMartLeads();
            return getLeadList;
        } catch (e) {
            throw e;
        }
    }


    async clientLeadList(req) {
        try {
            const clientLeadListQuery = await this.leadRepository.clientLeadList(req);
            return clientLeadListQuery;
        } catch (e) {
            throw e;
        }
    }

    async addCustomLead(req) {
        try {
            const addCustomLeadQuery = await this.leadRepository.addCustomLead(req);
            return { _id: addCustomLeadQuery._id };
        } catch (e) {
            throw e;
        }
    }

    async getLeadDetailsById(req) {
        try {
            const getLeadDetailsByIdQuery = await this.leadRepository.getLeadDetailsById(req);
            return getLeadDetailsByIdQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateLeadTags(req) {
        try {
            const updateLeadTagsQuery = await this.leadRepository.updateLeadTags(req);
            return { _id: updateLeadTagsQuery._id };
        } catch (e) {
            throw e;
        }
    }


    async removeLeadTag(req) {
        try {
            const removeLeadTagQuery = await this.leadRepository.removeLeadTag(req);
            return { _id: removeLeadTagQuery._id }
        } catch (e) {
            throw e;
        }
    }



    async inActiveLeadList(req) {
        try {
            const inActiveLeadListQuery = await this.leadRepository.inActiveLeadList(req);
            return { _id: inActiveLeadListQuery._id }
        } catch (e) {
            throw e;
        }
    }


    async getReport(req) {
        try {
            const getDailyReportQuery = await this.leadRepository.getReport(req);
            return getDailyReportQuery;
        } catch (e) {
            throw e;
        }
    }



    async updateLeadDetails(req) {
        try {
            const updateLeadDetailsQuery = await this.leadRepository.updateLeadDetails(req);
            return { _id: updateLeadDetailsQuery._id }
        } catch (e) {
            throw e;
        }
    }



    async salesTelercallerList() {
        try {
            const salesTelercallerListQuery = await this.leadRepository.salesTelercallerList();
            return salesTelercallerListQuery;
        } catch (e) {
            throw e;
        }
    }



    async allLeadList() {
        try {
            const allLeadListQuery = await this.leadRepository.allLeadList();
            return allLeadListQuery;
        } catch (e) {
            throw e;
        }
    }



    async uploadClientExcel(req) {
        try {
            const uploadClientExcelQuery = await this.leadRepository.uploadClientExcel(req);
            return { _id: uploadClientExcelQuery._id };
        } catch (e) {
            throw e;
        }
    }

    async modifiedLeadsCountByUser(req) {
        try {
            const totalLeadsCountQuery = await this.leadRepository.modifiedLeadsCountByUser(req);
            return totalLeadsCountQuery;
        } catch (e) {
            throw e;
        }
    }


    async adminAnalytics() {
        try {
            const adminAnalyticsQuery = await this.leadRepository.adminAnalytics();
            return adminAnalyticsQuery;
        } catch (e) {
            throw e;
        }
    }


    async conversionRatesLeadToSale() {
        try {
            const conversionRatesLeadToSaleQuery = await this.leadRepository.conversionRatesLeadToSale();
            return conversionRatesLeadToSaleQuery;
        } catch (e) {
            throw e;
        }
    }



    async recentModifiedLeads() {
        try {
            const assignLeadsQuery = await this.leadRepository.recentModifiedLeads();
            return assignLeadsQuery;
        } catch (e) {
            throw e;
        }
    }


    async salesCountAnalytics() {
        try {
            const salesCountAnalyticsQuery = await this.leadRepository.salesCountAnalytics();
            return salesCountAnalyticsQuery;
        } catch (e) {
            throw e;
        }
    }


    async editClientGst(req){
        try {
            const editClientGstQuery = await this.leadRepository.editClientGst(req);
            return {_id: editClientGstQuery._id};
        } catch (e) {
            throw e;
        }
    }

    async inActiveClientLead(req){
        try {
            const inActiveClientLeadQuery = await this.leadRepository.inActiveClientLead(req);
            return {_id : inActiveClientLeadQuery._id}
        } catch (e) {
            throw e;
        }
    }






}

module.exports = LeadService;