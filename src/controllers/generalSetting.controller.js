"use strict";
const { response } = require("../utils/apiResponse");
const GeneralSettingRepository = require('../repositories/generalSetting.repository');
const GeneralSettingService = require("../services/generalSetting.service");

const generalSetting= new GeneralSettingService(new GeneralSettingRepository());


module.exports.insertGeneralSetting = async(req, resp, next) => {
    try {
        const insertGeneralSetting = await generalSetting.insertGeneralSetting(req.body)
        const responseData = response(201,"Inserted Successfully",insertGeneralSetting,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.updateGeneralSetting = async(req, resp, next) => {
    try {
        const updateGeneralSettingQuery = await generalSetting.updateGeneralSetting(req.body);
        const responseData = response(201,"Updated Successfully",updateGeneralSettingQuery,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getGeneralSetting = async(req, resp, next) => {
    try {
        const getGeneralSettingQuery = await generalSetting.getGeneralSetting();
        const responseData = response(200,"Get General Setting Successfully",getGeneralSettingQuery,req);
        resp.status(200).json(responseData);
    } catch (e) {
       next(e);
    }
}