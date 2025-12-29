"use strict";
const { response } = require("../utils/apiResponse");
const CategoryRepository = require("../repositories/category.repository");
const CategoryService = require("../services/category.service");

const categoryService = new CategoryService(new CategoryRepository());

module.exports.addNewCategory = async(req,resp,next)=>{
    try{
        const insertNewCategory = await categoryService.addNewCategory(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewCategory,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.categoryList = async(req,resp,next)=>{
    try{
        const categoryList = await categoryService.categoryList(req.query);
        const responseData = response(200,"Category List",categoryList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.allCategoryList = async (req,resp,next) => {
    try{
        const allCategoryList = await categoryService.allCategoryList();
        const responseData = response(200,"All Category-List",allCategoryList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.deleteCategory = async (req,resp,next) => {
    try{
        const deleteCategory = await categoryService.deleteCategory(req.params);
        const responseData = response(201,"Deleted Successfully",deleteCategory,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}



module.exports.editCategory = async(req, resp, next) => {
    try {
        const editCategoryQuery = await categoryService.editCategory(req.body);
        const responseData = response(201, "Update Category Successfully", editCategoryQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}