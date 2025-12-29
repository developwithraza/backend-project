"use strict";
const { response } = require("../utils/apiResponse");

const AdminProfileRepository = require("../repositories/adminProfile.repository");
const AdminProfileService = require("../services/adminProfile.service");
const dateHelper = require('../utils/dateHelper');
const adminProfileService = new AdminProfileService(new AdminProfileRepository());

module.exports.registeration = async (req, resp, next) => {
    try {
        const registeration = await adminProfileService.registeration(req.body);
        const responseData = response(201, "Registered Successfully", registeration);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.login = async (req, resp, next) => {
    try {
        const adminLogin = await adminProfileService.login(req.body);
        const responseData = response(201, "Login Successfully", adminLogin, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.logout = async (req, resp, next) => {
    try {
        const adminLogout = await adminProfileService.logout();
        const responseData = response(201, "Logout Successfully", adminLogout, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getMyMonthlySummary = async (req, resp, next) => {
    try {
        const getMyMonthlySummaryQuery = await adminProfileService.getMyMonthlySummary(req.query);
        getMyMonthlySummaryQuery.data = getMyMonthlySummaryQuery.data.map((item) => {
            const login = dateHelper.timeInAMPM(item.loginTime);
            const logout = dateHelper.timeInAMPM(item.logoutTime);
            return {
                ...item,
                loginTime: login,
                logoutTime: logout,
                workingHours: item.logoutTime === 'Invalid Time' ? 0 : dateHelper.getTimeDiffInHours(login, logout),
            };
        });
        const responseData = response(200, "LogIn Activity Reports", getMyMonthlySummaryQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getProfile = async (req, resp, next) => {
    try {
        const getProfileQuery = await adminProfileService.getProfile();

        const filteredData = {
            fullName: getProfileQuery.fullName,
            email: getProfileQuery.email,
            roleName: getProfileQuery.roleName,
            permissions: getProfileQuery.permissions
        }
        const responseData = response(200, "Profile Details Successfully", filteredData, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.listAdminProfile = async (req, resp, next) => {
    try {
        const listAdminProfileQuery = await adminProfileService.listAdminProfile(req.query);
        const adminList = listAdminProfileQuery.data.map((admin) => ({
            _id: admin._id,
            fullName: admin.fullName,
            email: admin.email,
            type: admin.type,
            roleName: admin.roleName,
            password: admin.password,
            permissions: admin.permissions,
            status: admin.status,
            roleId: admin.roleId,
            addedDate: dateHelper.getDateInSlash(admin.addedDate),
        }));

        const responseData = response(200, "Admin Profile List Successfully", {
            admins: adminList,
            totalPage: listAdminProfileQuery.totalPage
        }, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.adminRoleStatus = async (req, resp, next) => {
    try {
        const adminRoleStatusQuery = await adminProfileService.adminRoleStatus(req.body);
        const responseData = response(201, "Role Status Update Successfully", adminRoleStatusQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.editListAdminProfile = async (req, resp, next) => {
    try {
        const editListAdminProfileQuery = await adminProfileService.editListAdminProfile(req.body);
        const responseData = response(201, "Admin profile and role updated successfully", editListAdminProfileQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.deleteAdminProfile = async (req, resp, next) => {
    try {
        const deleteAdminProfileQuery = await adminProfileService.deleteAdminProfile(req.body);
        const responseData = response(201, "Admin profile remove successfully", deleteAdminProfileQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


