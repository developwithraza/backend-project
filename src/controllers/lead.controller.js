"use strict";
const { response } = require("../utils/apiResponse");
const LeadRepository = require("../repositories/lead.repository");
const LeadService = require("../services/lead.service");
const dateHelper = require('../utils/dateHelper')
const leadService = new LeadService(new LeadRepository());

module.exports.addNewLead = async (req, resp, next) => {
    try {
        const insertNewLead = await leadService.addNewLead(req.body);
        const responseData = response(201, "Inserted Successfully", insertNewLead, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getAllLead = async (req, resp, next) => {
    try {
        const leadList = await leadService.leadList(req.query);
        const responseData = response(200, "Lead List", leadList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getIndiaMartLeads = async (req, resp, next) => {
    try {
        const leadList = await leadService.getIndiaMartLeads();
        console.log(leadList, "LeadList AutofetchData");
        const responseData = response(200, "India Mart lead List", leadList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.clientLeadList = async (req, resp, next) => {
    try {
        console.log("Hello");
        const clientLeadListQuery = await leadService.clientLeadList(req.query);
        const responseData = response(200, "Client leads List", clientLeadListQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.addCustomLead = async (req, resp, next) => {
    try {
        const addCustomLeadQuery = await leadService.addCustomLead(req.body);
        const responseData = response(201, "Custom Client leads add Succcessfully", addCustomLeadQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.getLeadDetailsById = async (req, resp, next) => {
    try {
        const getLeadDetailsByIdQuery = await leadService.getLeadDetailsById(req.query);
        console.log(getLeadDetailsByIdQuery, "getLeadDetailsByIdQuery");
        getLeadDetailsByIdQuery.queryTime = dateHelper.timeInAMPM(getLeadDetailsByIdQuery.queryTime);
        getLeadDetailsByIdQuery.expectedClosedDate = getLeadDetailsByIdQuery.expectedClosedDate === 'N/A' ? 'N/A' : dateHelper.getDateInSlash(getLeadDetailsByIdQuery.expectedClosedDate);
        getLeadDetailsByIdQuery.addedDate = dateHelper.getDateInSlash(getLeadDetailsByIdQuery.addedDate);
       
        if (Array.isArray(getLeadDetailsByIdQuery.followUps)) {
            getLeadDetailsByIdQuery.followUps = getLeadDetailsByIdQuery.followUps.sort((a, b) => b._id.toString().localeCompare(a._id.toString())).map(fu => ({
                ...fu,
                followUpDate: dateHelper.getDateInSlash(fu.followUpDate)
            }));
        }
        const responseData = response(200, "Details Client leads Succcessfully", getLeadDetailsByIdQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.updateLeadTags = async (req, resp, next) => {
    try {
        const updateLeadTagsQuery = await leadService.updateLeadTags(req.body);
        const responseData = response(201, "Lead tag updated succcessfully", updateLeadTagsQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.removeLeadTag = async (req, resp, next) => {
    try {
        const updateLeadTagsQuery = await leadService.removeLeadTag(req.body);
        const responseData = response(201, "Remove lead tag  succcessfully", updateLeadTagsQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.inActiveLeadList = async (req, resp, next) => {
    try {
        const inActiveLeadListQuery = await leadService.inActiveLeadList(req.body);
        const responseData = response(201, "Remove leadname succcessfully", inActiveLeadListQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.getDailyReport = async (req, resp, next) => {
    try {
        const getDailyReportQuery = await leadService.getReport(req.query);
        const responseData = response(200, "Daily reports succcessfully", getDailyReportQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.updateLeadDetails = async (req, resp, next) => {
    try {
        const updateLeadDetailsQuery = await leadService.updateLeadDetails(req.body);
        const responseData = response(201, "update leads details succcessfully", updateLeadDetailsQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.salesTelercallerList = async (req, resp, next) => {
    try {
        const salesTelercallerListQuery = await leadService.salesTelercallerList();
        const responseData = response(200, "Sales List", salesTelercallerListQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.allLeadList = async (req, resp, next) => {
    try {
        const allLeadListQuery = await leadService.allLeadList();
        const responseData = response(200, "Lead List", allLeadListQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}




module.exports.uploadClientExcel = async (req, resp, next) => {
    try {
        const uploadClientExcelQuery = await leadService.uploadClientExcel(req);
        const responseData = response(201, "Excel Upload Successfully", uploadClientExcelQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.modifiedLeadsCountByUser = async (req, resp, next) => {
    try {
        const totalLeadsCountQuery = await leadService.modifiedLeadsCountByUser(req.query);
        const responseData = response(200, "Total Clients Leads And Assign By", totalLeadsCountQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.adminAnalytics = async (req, resp, next) => {
    try {
        const adminAnalyticsQuery = await leadService.adminAnalytics();
        const responseData = response(200, "Admin Analytics", adminAnalyticsQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.conversionRatesLeadToSale = async (req, resp, next) => {
    try {
        const conversionRatesLeadToSaleQuery = await leadService.conversionRatesLeadToSale();
        const responseData = response(200, "Conversion Rates Lead To Sale", conversionRatesLeadToSaleQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


//Sales Dashboard
module.exports.recentModifiedLeads = async (req, resp, next) => {
    try {
        const assignLeadsQuery = await leadService.recentModifiedLeads();
        const responseData = response(200, "Recent Modified Leads", assignLeadsQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.salesCountAnalytics = async (req, resp, next) => {
    try {
        const salesCountAnalyticsQuery = await leadService.salesCountAnalytics();
        const responseData = response(200, "Sales Count Analytics", salesCountAnalyticsQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.editClientGst = async (req, resp, next) => {
    try {
        const editClientGstQuery = await leadService.editClientGst(req.body);
        const responseData = response(201, "Updated Client Gst Successfully", editClientGstQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}




module.exports.inActiveClientLead = async (req, resp, next) => {
    try {
        const inActiveClientLeadQuery = await leadService.inActiveClientLead(req.body);
        const responseData = response(201, "Delete ClientLead Successfully", inActiveClientLeadQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}