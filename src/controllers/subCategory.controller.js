"use strict";
const { response } = require("../utils/apiResponse");
const SubCategoryRepository = require("../repositories/subCategory.repository");
const SubCategoryService = require("../services/subCategory.service");

const subCategoryService = new SubCategoryService(new SubCategoryRepository());

module.exports.addNewSubCategory = async(req,resp,next)=>{
    try{
        const insertNewSubCategory = await subCategoryService.addNewSubCategory(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewSubCategory,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.subCategoryList = async(req,resp,next)=>{
    try{
        const subCategoryList = await subCategoryService.subCategoryList(req.query);
        const responseData = response(200,"Sub-Category List",subCategoryList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.allSubCategory = async (req,resp,next)=>{
    try{
        const allSubCategory = await subCategoryService.allSubCategoryList(req.query);
        const responseData = response(200,"All Sub-Category List",allSubCategory,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.deleteSubCategory = async (req,resp,next) => {
    try{
        const deleteSubCategory = await subCategoryService.deleteSubCategory(req.params);
        const responseData = response(201,"Deleted Successfully",deleteSubCategory,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}


module.exports.editSubCategory = async(req, resp, next) => {
    try {
        const editSubCategoryQuery = await subCategoryService.editSubCategory(req.body);
        const responseData = response(201, "Update SubCategory Successfully",editSubCategoryQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}