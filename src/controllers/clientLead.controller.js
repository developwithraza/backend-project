"use strict";
const { response } = require("../utils/apiResponse");
const ClientRepository = require("../repositories/clientLead.repository");
const ClientService = require("../services/clientLead.service");
const dateHelper = require('../utils/dateHelper');
const clientService = new ClientService(new ClientRepository());

module.exports.addNewClientLead = async (req, resp, next) => {
    try {
        const insertNewClientLead = await clientService.addNewClientLead(req.body);
        const responseData = response(201, "Inserted Successfully", insertNewClientLead, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.clientList = async (req, resp, next) => {
    try {
        const clientList = await clientService.clientList(req.query);
        clientList.data = clientList.data.map((item) => {
            return {
                ...item,
                addedDate: dateHelper.getDateInSlash(item.addedDate),
            }
        })
        const responseData = response(200, "Client List", clientList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.allClientList = async (req, resp, next) => {
    try {
        const allClientList = await clientService.allClientList(req.query);
        const responseData = response(200, "All Client List", allClientList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.clientLeadList = async (req, resp, next) => {
    try {
         
        const clientLeadList = await clientService.clientLeadList();
        console.log(clientLeadList,"clientLeadList");
        const responseData = response(200, "All Client List", clientLeadList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.addCustomTag = async (req, resp, next) => {
    try {
        const addCustomTag = await clientService.addCustomTagToClientLead(req.params, req.body);
        const responseData = response(201, "Added Custom-Tag", addCustomTag, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.updateClientLeadStatus = async (req, resp, next) => {
    try {
        const updateStatus = await clientService.updateClientLeadStatus(req.params, req.body);
        const responseData = response(201, "Status Updated Successfully", updateStatus, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.deleteClientLeadCustomTag = async (req, resp, next) => {
    try {
        const deleteCustomTagOnClientLead = await clientService.deleteCustomTagOnClientLead(req.params, req.body);
        const responseData = response(201, "Removed Successfully", deleteCustomTagOnClientLead, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.addNewClient = async (req, resp, next) => {
    try {
        const addNewClientQuery = await clientService.addNewClient(req.body);
        const responseData = response(201, "Add New Client Successfully", addNewClientQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.editClientBankDetails = async (req, resp, next) => {
    try {
        const editClientBankDetailsQuery = await clientService.editClientBankDetails(req.body);
        const responseData = response(201, "Add New Client Successfully", editClientBankDetailsQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.assignLeadToSalesTeam = async (req, resp, next) => {
    try {
        const assignLeadToSalesTeamQuery = await clientService.assignLeadToSalesTeam(req.body);
        const responseData = response(201, "Client Lead Assign Successfully", assignLeadToSalesTeamQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.particularAssignLeadList = async(req, resp,next) => {
    try {
        const particularAssignLeadListQuery = await clientService.particularAssignLeadList();
        const responseData = response(200, "Get List Client Lead Assign Successfully", particularAssignLeadListQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getFollowUpsByDate = async(req, resp, next) => {
    try {
        const getFollowUpsByDateQuery = await clientService.getFollowUpsByDate(req.query);
        const responseData = response(200, "Get All FollowUp by date Successfully", getFollowUpsByDateQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}