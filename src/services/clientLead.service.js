const ConflictError = require("../errors/conflict.error");
const dateHelper = require('../utils/dateHelper');

class ClientLeadService {

    constructor(clientLeadRepository) {
        this.clientLeadRepository = clientLeadRepository
    }

    async addNewClientLead(req) {
        try {
            const isClientAlreadyExist = await this.clientLeadRepository.isClientExist(req);
            if (isClientAlreadyExist) {
                req.clientId = isClientAlreadyExist._id;
            }
            const addNewClientProfile = await this.clientLeadRepository.addNewClientLead(req);
            return { _id: addNewClientProfile._id }
        } catch (e) {
            throw e;
        }
    }

    async clientList(query) {
        try {
            const clientList = await this.clientLeadRepository.clientList(query);
            return clientList;
        } catch (e) {
            throw e;
        }
    }

    async allClientList() {
        try {
            const allClientList = await this.clientLeadRepository.allClientList();
            return allClientList;
        } catch (e) {
            throw e;
        }
    }

    async clientLeadList() {
        try {
            let clientLeadList = await this.clientLeadRepository.clientLeadList();
            return clientLeadList;
        } catch (e) {
            throw e;
        }
    }

    async addCustomTagToClientLead(params, body) {
        try {
            const customTagIds = Array.isArray(body.customTagId) ? [body.customTagId] : body.customTagId;
            const isCustomTagExist = await this.clientLeadRepository.isCutomTagOnClientLeadExist(params.clientLeadId, customTagIds);
            if (isCustomTagExist) {
                throw new ConflictError("Custom Tag Already Exist", { customTagId: body.customTagId });
            }
            let addCustomTag = await this.clientLeadRepository.addCustomTagToLead(params.clientLeadId, body);
            return { _id: addCustomTag._id };
        } catch (e) {
            throw e;
        }
    }

    async updateClientLeadStatus(params, body) {
        try {
            const updateClientLeadStatus = await this.clientLeadRepository.updateClientLeadStatus(params.clientLeadId, body);
            return { _id: updateClientLeadStatus._id };
        } catch (e) {
            throw e;
        }
    }

    async deleteCustomTagOnClientLead(params, body) {
        try {
            const removeClientLeadTag = await this.clientLeadRepository.removeClientLeadCustomTag(params.clientLeadId, body);
            return { _id: removeClientLeadTag._id };
        } catch (e) {
            throw e;
        }
    }


    async addNewClient(body) {
        try {
            const addNewClientQuery = await this.clientLeadRepository.addNewClient(body);
            return { _id: addNewClientQuery._id }
        } catch (e) {
            throw e;
        }
    }


    async editClientBankDetails(req) {
        try {
            const editClientBankDetailsQuery = await this.clientLeadRepository.editClientBankDetails(req);
            return { _id: editClientBankDetailsQuery._id }
        } catch (e) {
            throw e;
        }
    }


    async assignLeadToSalesTeam(req) {
        try {
            const assignLeadToSalesTeamQuery = await this.clientLeadRepository.assignLeadToSalesTeam(req);
            return { _id: assignLeadToSalesTeamQuery._id };
        } catch (e) {
            throw e;
        }
    }



    async particularAssignLeadList(req) {
        try {
            const particularAssignLeadListQuery = await this.clientLeadRepository.particularAssignLeadList();
            return particularAssignLeadListQuery;
        } catch (e) {
            throw e;
        }
    }

    async getFollowUpsByDate(req) {
        try {
            const leads = await this.clientLeadRepository.getFollowUpsByDate(req);

            const finalData = leads.map((lead) => {
                return {
                    ...lead,
                    followUps: lead.followUps.map((followUp) => {
                        return {
                            ...followUp,
                            followUpDate: dateHelper.getDateInSlash(followUp.followUpDate)
                        };
                    })
                };
            });

            return finalData;
        } catch (e) {
            throw e;
        }
    }

}


module.exports = ClientLeadService