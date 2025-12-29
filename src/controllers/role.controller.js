"use strict";
const { response } = require("../utils/apiResponse");
const RoleRepository = require("../repositories/role.repository");
const RoleService = require("../services/role.service");

const roleService = new RoleService(new RoleRepository());

module.exports.addNewRole = async (req, resp, next) => {
    try {
        const insertNewRole = await roleService.addNewRole(req.body);
        const responseData = response(201, "Inserted Successfully", insertNewRole, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getRoleList = async (req, resp, next) => {
    try {
        const getRoleList = await roleService.getRoleList();
        const responseData = response(200, "Role List", getRoleList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

//  async getRoleList(req) {
//         try {
//             const filter = {
//                 isActive: true
//             }
//             const currentPage = +req.currentPage - 1 || defaultPagination.currentPage;
//             const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
//             const descendingOrder = { _id: -1 };


//             const totalCount = await Role.countDocuments(filter);
//             const totalPage = Math.ceil(totalCount / itemsPerPage);
//             const fetchQuery = await Role.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean();
//             return { data: fetchQuery, totalPage };
//         } catch (e) {
//             throw e;
//         }
//     }


module.exports.addNewRolePermission = async (req, resp, next) => {
    try {
        const addRolePermission = await roleService.addNewRolePermission(req.body);
        const responseData = response(201, "New Permission Added in Role", addRolePermission, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.updateRole = async (req, resp, next) => {
    try {
        const updatedRoleQuery = await roleService.updateRole(req.body);
        const responseData = response(201, "Update Role Successfully", updatedRoleQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.updateRolePermission = async (req, resp, next) => {
    try {
        const updateRolePermissionQuery = await roleService.updateRolePermission(req.body);
        const responseData = response(201, "Update Role Permission Successfully", updateRolePermissionQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.deleteRole = async (req, resp, next) => {
    try {
        const deleteRoleQuery = await roleService.deleteRole(req.body);
        const responseData = response(201, "Delete Role Successfully", deleteRoleQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}

module.exports.listOfAllSalesTeam = async (req, resp, next) => {
    try {
        const listOfAllSalesTeamQuery = await roleService.listOfAllSalesTeam();
        const responseData = response(200, "Get List Of All Sales Team Successfully", listOfAllSalesTeamQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}