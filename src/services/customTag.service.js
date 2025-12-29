"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const dateHelper = require("../utils/dateHelper");
const ConflictError = require("../errors/conflict.error");

class CustomTagService {
    constructor(customTagRepository) {
        this.customTagRepository = customTagRepository;
    }

    async addNewCustomTag(req, resp) {
        try {
            const isCustomTagExist = await this.customTagRepository.isCustomTagExist(req.customTagName);
            if (isCustomTagExist) {
                throw new ConflictError("Category Name Already Exist", { data: req.customTagName });
            }
            const insertNewCustomTag = await this.customTagRepository.addNewCustomTag(req);
            return { _id: insertNewCustomTag._id };
        } catch (e) {
            throw e;
        }
    }


    async customTagList(req, resp) {
        const getCustomTagList = await this.customTagRepository.customTagList(req);
        getCustomTagList.data = getCustomTagList.data.map(customTag => ({
            ...customTag,
            addedDate: dateHelper.getDateInSlash(customTag.addedDate)
        }))
        return getCustomTagList;
    }


    async editCustomTag(req) {
        try {
            const editCustomTagsQuery = await this.customTagRepository.editCustomTag(req);
            return { _id: editCustomTagsQuery._id }
        } catch (e) {
            throw e;
        }
    }
    async removeCustomTag(req) {
        try {
            const removeCustomTagsQuery = await this.customTagRepository.removeCustomTag(req);
            return { _id: removeCustomTagsQuery._id }
        } catch (e) {
            throw e;
        }
    }



}

module.exports = CustomTagService;