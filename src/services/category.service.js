"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const dateHelper = require("../utils/dateHelper");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");

class CategoryService {
    constructor(categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async addNewCategory(req, resp) {
        try {
            const isCategoryExist = await this.categoryRepository.isCategoryExist(req.categoryName);
            if (isCategoryExist) {
                throw new ConflictError("Category Name Already Exist", { data: req.categoryName });
            }
            const insertNewCategory = await this.categoryRepository.insertNewCategory(req);
            return { _id: insertNewCategory._id };
        } catch (e) {
            throw e;
        }
    }


    async categoryList(req, resp) {
        try{
            const getCategoryList = await this.categoryRepository.categoryList(req);
            getCategoryList.data = getCategoryList.data.map(category => ({
                ...category,
                addedDate: dateHelper.getDateInSlash(category.addedDate)
            }))
            return getCategoryList;
        }catch(e){
            throw e;
        }
    }

    async allCategoryList(req,resp){
        try{
            const getAllCategoryList = await this.categoryRepository.allCategoryList(req);
            return getAllCategoryList;
        }catch(e){
            throw e;
        }
    }

    async deleteCategory(params,resp){
        try{
            const deleteCategory = await this.categoryRepository.deleteCategory(params.categoryId);
           return {_id:deleteCategory._id}
        }catch(e){
            throw e;
        }
    }


    async editCategory(req){
        try {
            const editCategoryQuery = await this.categoryRepository.editCategory(req);
            return {_id:editCategoryQuery._id}
        } catch (e) {
            throw e;
        }
    }
}

module.exports = CategoryService;