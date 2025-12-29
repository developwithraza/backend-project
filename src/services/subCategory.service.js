"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const dateHelper = require("../utils/dateHelper");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");

class SubCategoryService {
    constructor(subCategoryRepository) {
        this.subCategoryRepository = subCategoryRepository;
    }

    async addNewSubCategory(req, resp) {
        try {
            const isSubCategoryExist = await this.subCategoryRepository.isSubCategoryExist(req.subCategoryName);
            if (isSubCategoryExist) {
                throw new ConflictError("Sub-Category Name Already Exist", { data: req.subCategoryName });
            }
            const insertNewSubCategory = await this.subCategoryRepository.insertNewSubCategory(req);
            return { _id: insertNewSubCategory._id };
        } catch (e) {
            throw e;
        }
    }


    async subCategoryList(req, resp) {
        try {
            const getSubCategoryList = await this.subCategoryRepository.subCategoryList(req);
            getSubCategoryList.data = getSubCategoryList.data.map(subCategory => ({
                ...subCategory,
                addedDate: dateHelper.getDateInSlash(subCategory.addedDate)
            }))
            return getSubCategoryList;
        } catch (e) {
            throw e;
        }
    }

    async allSubCategoryList(req,resp){
        try {
            const allSubCategoryList = await this.subCategoryRepository.allSubCategoryList();
            return allSubCategoryList;
        } catch (e) {
            throw e;
        }
    }

    async deleteSubCategory(params, resp) {
        try {
            const deleteSubCategory = await this.subCategoryRepository.deleteSubCategory(params.subCategoryId);
            return { _id: deleteSubCategory._id};
        } catch (e) {
            throw e;
        }
    }

    async editSubCategory(req) {
        try {
            const editSubCategoryQuery = await this.subCategoryRepository.editSubCategory(req);
            return {_id:editSubCategoryQuery._id}
        } catch (e) {
            throw e;
        }
    }
}

module.exports = SubCategoryService;