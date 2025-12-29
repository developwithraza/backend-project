"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");
const mongoose = require('mongoose');
const httpContext = require("express-http-context");
class AdminProfileService {
    constructor(adminProfileRepository) {
        this.adminProfileRepository = adminProfileRepository;
    }

    async registeration(req, resp) {
        try {
            const isAlreadyExist = await this.adminProfileRepository.isEmailExist(req.email);
            if (isAlreadyExist) {
                throw new ConflictError("Email Already Exist", { data: req.email });
            }
            const newRegisteration = await this.adminProfileRepository.newRegisteration(req);
            return { _id: newRegisteration._id };
        } catch (e) {
            throw e;
        }
    }

    async login(req, resp) {
        try {
            const getLoginDetails = await this.adminProfileRepository.getAdminProfileViaEmail(req.email);

            if (getLoginDetails.status === 'INACTIVE') {
                throw new NotFoundError("Your ID is deactivated");
            }

            if (!getLoginDetails) {
                throw new NotFoundError("Invalid Email", { data: req.email });
            }
            if (getLoginDetails.password !== req.password) {
                throw new NotFoundError("Invalid Password", { data: req.email });
            }
            const roleDetails = await this.adminProfileRepository.getRoleById(getLoginDetails.roleId);
            const accessToken = jwt.sign({ loginId: getLoginDetails._id, type: getLoginDetails.type, email: getLoginDetails.email, roleName: roleDetails?.role }, JWT_TOKEN_SALT);
            const updateToken = await this.adminProfileRepository.updateToken(getLoginDetails._id, accessToken);

            const loginDetailsObj = {
                loginId: getLoginDetails._id,
            };

            httpContext.set('loginDetails', loginDetailsObj);

            await this.adminProfileRepository.saveLoginTime();
           
            return {
                accessToken: updateToken.accessToken,
                type: updateToken.type,
                role: roleDetails.role,
                permissions: roleDetails.permissions
            };
        } catch (e) {
            throw e;
        }
    }


    async logout(){
        try {
            const logoutQuery = await this.adminProfileRepository.logout();
            return {_id:logoutQuery._id};
        } catch (e) {
            throw e;
        }
    }


    async getMyMonthlySummary(req){
        try {
            const getMyMonthlySummaryQuery = await this.adminProfileRepository.getMyMonthlySummary(req);
            return getMyMonthlySummaryQuery;
        } catch (e) {
            throw e;
        }
    }
    
    async getProfileViaId(adminId, resp) {
        try {
            const getProfile = await this.adminProfileRepository.getAdminProfileViaId(adminId);
            if (!getProfile) {
                throw new NotFoundError("Invalid Email", { data: adminId });
            }
            return getProfile;
        } catch (e) {
            throw e;
        }
    }

    async getProfile() {
        try {
            const getProfileQuery = await this.adminProfileRepository.getProfile();
            if (!getProfileQuery) {
                throw new NotFoundError("Not Found");
            }
            return getProfileQuery;
        } catch (e) {
            throw e;
        }
    }


    async listAdminProfile(req) {
        try {
            const listAdminProfileQuery = await this.adminProfileRepository.listAdminProfile(req);
            if (!listAdminProfileQuery) {
                throw new NotFoundError("Not Found");
            }
            return listAdminProfileQuery;
        } catch (e) {
            throw e;
        }
    }

    async adminRoleStatus(req) {
        try {
            const adminRoleStatusQuery = await this.adminProfileRepository.adminRoleStatus(req);
            if (!adminRoleStatusQuery) {
                throw new NotFoundError("Not Found");
            }
            return { _id: adminRoleStatusQuery._id };
        } catch (e) {
            throw e;
        }
    }


    async editListAdminProfile(req) {
        try {
            const editListAdminProfileQuery = await this.adminProfileRepository.editListAdminProfile(req);
            if (!editListAdminProfileQuery) {
                throw new NotFoundError("Not Found");
            }
            return { _id: editListAdminProfileQuery._id };
        } catch (e) {
            throw e;
        }
    }



    async deleteAdminProfile(req){
        try {
            const deleteAdminProfileQuery = await this.adminProfileRepository.deleteAdminProfile(req);
            return {_id: deleteAdminProfileQuery._id};
        } catch (e) {
            throw e;
        }
    }
}

module.exports = AdminProfileService;