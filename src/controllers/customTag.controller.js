"use strict";

const { response } = require("../utils/apiResponse");
const CustomTagRepository = require("../repositories/customTag.repository");
const CustomTagService = require("../services/customTag.service");

const customTagService = new CustomTagService(new CustomTagRepository());

module.exports.addNewCustomTag = async(req,resp,next)=>{
    try{
        const insertNewCustomTag = await customTagService.addNewCustomTag(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewCustomTag,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.getAllCustomTag = async(req,resp,next)=>{
    try{
        const customTagList = await customTagService.customTagList(req.query);
        const responseData = response(200,"Custom-Tag List",customTagList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}



module.exports.editCustomTag = async(req, resp, next) => {
    try {
        const editCustomTagsQuery = await customTagService.editCustomTag(req.body);
        const responseData = response(201,"Updated custom tag successfully",editCustomTagsQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.removeCustomTag = async(req, resp, next) => {
    try {
        const removeCustomTagQuery = await customTagService.removeCustomTag(req.body);
        const responseData = response(201, "Remove custom tag successfully", removeCustomTagQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

