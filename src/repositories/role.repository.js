const httpContext = require("express-http-context");
const { Role, RolePermission, AdminProfile } = require("../modals");
const badRequestError = require('../errors/badRequest.error');
const mongoose = require('mongoose');

class RoleRepository {

    async isRoleExist(role) {
        try {
            const filter = {
                role: role,
                isActive: true
            }
            const fetchQuery = await Role.findOne(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewRole(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Role.create({
                role: req.roleName,
                permissions: req.permissions,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async getRoleList() {
        try {
            const filter = {
                isActive: true
            }
            const fetchQuery = await Role.find(filter).sort({_id:-1}).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async updateRole(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.roleId,
            };

            const update = {
                role: req.roleName,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };

            const options = { new: true };
            const updateQuery = await Role.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async addPermissionInRole(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await RolePermission.create({
                roleId: req.roleId,
                permission: req.permission,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateRolePermission(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                _id: req.roleId
            };
            const update = {
                permissions: req.permissions,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date(),
            };
            const options = { new: true };
            const updateRolePermission = await Role.findByIdAndUpdate(filter, update, options);
            return updateRolePermission;
        } catch (e) {
            throw e;
        }
    }




    async deleteRole(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const role = await Role.findOne({ _id: req.roleId, isActive: true });

            // Restrict deletion of ADMIN and SalesManagement roles
            if (["ADMIN", "SalesManagement"].includes(role.role)) {
                throw new badRequestError(`${role.role} role cannot be deleted`);
            }

            const update = {
                isActive: false,
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };
            const deleteRoleQuery = await Role.findByIdAndUpdate(req.roleId, update, options);
            return deleteRoleQuery;
        } catch (e) {
            throw e;
        }
    }



    async listOfAllSalesTeam(req){
        try {
            const filter = {
                isActive:true,
                roleId:new mongoose.Types.ObjectId('68187d2f3eb42eb4f0243fdc')
            };
            const listOfAllSalesTeamQuery = await AdminProfile.find(filter).select("_id fullName").lean();
            return listOfAllSalesTeamQuery;
        } catch (e) {
            throw e;
        }
    }





}


module.exports = RoleRepository;