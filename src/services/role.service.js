"use strict";

const ConflictError = require("../errors/conflict.error");
const dateHelper = require("../utils/dateHelper");

class RoleService {
    constructor(roleRepository) {
        this.roleRepository = roleRepository;
    }

    async addNewRole(req, resp) {
        try {
            const isRoleExist = await this.roleRepository.isRoleExist(req.roleName);
            if(isRoleExist){
                throw new ConflictError("Role Already Exist",{data:req.roleName});
            }
            const addNewRole = await this.roleRepository.addNewRole(req);
            return {_id: addNewRole._id};
        } catch (e) {
            throw e;
        }
    }

    async getRoleList(req,resp) {
        try{
            let getRoleList = await this.roleRepository.getRoleList();
            getRoleList = getRoleList.map(role=>({
                ...role,
                addedDate: dateHelper.getDateInSlash(role.addedDate)
            }))
            return getRoleList;
        }catch(e){
            throw e;
        }
    }

    async addNewRolePermission(req,resp){
        try{
            const addNewPermissionInRole = await this.roleRepository.addPermissionInRole(req);
            return {_id: addNewPermissionInRole._id};
        }catch(e){
            throw e;
        }
    }


    async updateRole(req, resp) {
        try {
            const updatedRoleQuery  = await this.roleRepository.updateRole(req);
            return {_id: updatedRoleQuery._id};
        } catch (e) {
            throw e;
        }
    }



    async updateRolePermission (req){
        try {
            const updateRolePermissionQuery = await this.roleRepository.updateRolePermission(req);
            return {_id:updateRolePermissionQuery._id}
        } catch (e) {
            throw e;
        }
    }


    async deleteRole(req){
        try {
            const deleteRoleQuery = await this.roleRepository.deleteRole(req);
            return {_id: deleteRoleQuery._id};
        } catch (e) {
            throw e;
        }
    }

    
    async listOfAllSalesTeam(req){
        try {
            const listOfAllSalesTeamQuery = await this.roleRepository.listOfAllSalesTeam();
            return listOfAllSalesTeamQuery;
        } catch (e) {
            throw e;
        }
    }
}

module.exports = RoleService;