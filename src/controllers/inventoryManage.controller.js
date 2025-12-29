"use strict";
const { response } = require("../utils/apiResponse");
const InventoryManageRepository = require("../repositories/inventoryManage.repository");
const InventoryManageService = require("../services/inventoryManage.service");

const inventoryManageService = new InventoryManageService(new InventoryManageRepository());

module.exports.addProductNewStock = async (req, resp, next) => {
    try {
        const insertProductNewStock = await inventoryManageService.addProductNewStock(req.body);
        const responseData = response(201,"Inserted Successfully",insertProductNewStock,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.inventoryProductTransfer = async (req, resp, next) => {
    try {
        const inventoryProductTransfer = await inventoryManageService.inventoryProductTransfer(req.body);
        const responseData = response(201,"Ware-House Product Transfer Successfully",inventoryProductTransfer,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.inventoryProductAdjustment = async (req, resp, next) => {
    try {
        const inventoryProductAdjustment = await inventoryManageService.inventoryProductAdjustment(req.body);
        const responseData = response(201,"Ware-House Product Adjusted Successfully",inventoryProductAdjustment,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getWareHouseInventoryListing = async (req, resp, next) => {
    try {
        const getInventoryList = await inventoryManageService.getWareHouseInventoryListing(req.query, req.params);
        const responseData = response(200,"Inventory List",getInventoryList,req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getWareHouseBatchList = async (req,resp,next) => {
    try{
        const getWareHouseBatchList = await inventoryManageService.getWareHouseBatchList(req.params);
        const responseData = response(200,"Batch List",getWareHouseBatchList);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.getWareHouseSupplierList = async (req,resp,next) => {
    try{
        const getWareHouseSupplierList = await inventoryManageService.getWareHouseSupplierList(req.params);
        const responseData = response(200,"Supplier List",getWareHouseSupplierList);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.getParticularWareHouseProductList = async (req, resp, next) => {
    try {
        const getWareHouseInventory = await inventoryManageService.getWareHouseProductList(req.query, req.params);
        const responseData = response(200,"WareHouse Product-List",getWareHouseInventory);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getWareHouseAllProduct = async (req, resp, next) => {
    try {
        const getWareHouseAllProduct = await inventoryManageService.getWareHouseAllProduct(req.params);
        const responseData = response(200,"WareHouse All Product-List",getWareHouseAllProduct);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.getWareHouseTransferList = async (req, resp, next) => {
    try {
        const getWareHouseTransferList = await inventoryManageService.getWareHouseTransferList(req.params,req.query);
        const responseData = response(200,"WareHouse Transfer-List",getWareHouseTransferList);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getWareHouseAdjustmentList = async (req,resp,next) => {
    try{
        const getWareHouseAdjustmentList = await inventoryManageService.getWareHouseAdjustmentList(req.params);
        const responseData = response(200,"WareHouse Adjustment-List",getWareHouseAdjustmentList);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}