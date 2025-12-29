"use strict";

const ConflictError = require("../errors/conflict.error");

class SupplierService {
    constructor(supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    async addNewSupllierName(req, resp) {
        try {
            const isSupplierExist = await this.supplierRepository.isSupplierExist(req.supplierName);
            if(isSupplierExist){
                throw new ConflictError("Supplier Already Exist",{data:req.supplierName});
            }
            const addNewSupplier = await this.supplierRepository.addNewSupplier(req);
            return {_id: addNewSupplier._id};
        } catch (e) {
            throw e;
        }
    }

    async getSupplierList(req,resp) {
        try{
            const getSupplierList = await this.supplierRepository.getSupplierList(req);
            return getSupplierList;
        }catch(e){
            throw e;
        }
    }


    async editSupplier(req, resp) {
        try {
            const editSupplierQuery = await this.supplierRepository.editSupplier(req);
            return {_id:editSupplierQuery._id}
        } catch (e) {
            throw e;
        }
    }


    async removeSupplier(req, resp) {
        try {
            const editSupplierQuery = await this.supplierRepository.removeSupplier(req);
            return {_id:editSupplierQuery._id}
        } catch (e) {
            throw e;
        }
    }
}

module.exports = SupplierService;