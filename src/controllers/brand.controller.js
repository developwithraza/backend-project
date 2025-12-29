"use strict";
const { response } = require("../utils/apiResponse");
const BrandRepository = require("../repositories/brand.repository");
const BrandService = require("../services/brand.service");
const dateHelper = require("../utils/dateHelper");
const brandService = new BrandService(new BrandRepository());

module.exports.addNewBrand = async(req,resp,next)=>{
    try{
        const insertNewBrand = await brandService.addNewBrand(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewBrand,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.brandList = async(req,resp,next)=>{
    try{
        let brandList = await brandService.brandList(req.query);
        const responseData = response(200,"Brand List",brandList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.allBrandList = async (req,resp,next) => {
    try{
        const allBrandList = await brandService.allBrandList();
        const responseData = response(200,"All Brand List",allBrandList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.deleteBrand = async (req,resp,next) => {
    try{
        const deleteBrand = await brandService.deleteBrand(req.params);
        const responseData = response(201,"Deleted Successfully",deleteBrand,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}


module.exports.editBrand = async(req, resp, next) => {
    try {
        const editBrandQuery = await brandService.editBrand(req.body);
        const responseData = response(201, "Update Brand Successfully",editBrandQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}