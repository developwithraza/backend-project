"use strict";
const { response } = require("../utils/apiResponse");
const SupplierRepository = require("../repositories/supplier.repository");
const SupplierService = require("../services/supplier.service");
const dateHelper = require('../utils/dateHelper');
const supplierService = new SupplierService(new SupplierRepository());

module.exports.addNewSupplier = async(req,resp,next)=>{
    try{
        const insertNewSupplier = await supplierService.addNewSupllierName(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewSupplier,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.getSupplierList = async(req,resp,next)=>{
    try{
        const getSupplierList = await supplierService.getSupplierList(req.query);
        getSupplierList.data = getSupplierList.data.map((item) => {
            return {
                ...item,
                addedDate: dateHelper.getDateInSlash(item.addedDate),
            }
        })
        const responseData = response(200,"Supplier List",getSupplierList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.editSupplier = async(req, resp, next) => {
    try {
        const editSupplierQuery = await supplierService.editSupplier(req.body);
        const responseData = response(201,"Update Supplier Successfully",editSupplierQuery,req);
        resp.status(201).json(responseData);
    } catch (e) {
      next(e);   
    }
}


module.exports.removeSupplier = async(req, resp, next) => {
    try {
        const removeSupplierQuery = await supplierService.removeSupplier(req.body);
        const responseData = response(201,"Remove Supplier Successfully",removeSupplierQuery,req);
        resp.status(201).json(responseData);
    } catch (e) {
      next(e);   
    }
}