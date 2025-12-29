"use strict";
const { response } = require("../utils/apiResponse");
const WareHouseRepository = require("../repositories/wareHouse.repository");
const WareHouseService = require("../services/wareHouse.service");
const dateHelper = require('../utils/dateHelper');
const wareHouseService = new WareHouseService(new WareHouseRepository());

module.exports.addNewWareHouse = async (req, resp, next) => {
    try {
        const insertNewRole = await wareHouseService.addNewWareHouse(req.body);
        const responseData = response(201, "Inserted Successfully", insertNewRole);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getWareHouseList = async (req, resp, next) => {
    try {
        const getWareHouseList = await wareHouseService.getWareHouseList(req.query);

        getWareHouseList.data = getWareHouseList.data.map((item) => {
            return {
                ...item,
                addedDate: dateHelper.getDateInSlash(item.addedDate),
            }
        })
        const responseData = response(200, "Ware-House List", getWareHouseList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getAllWareHouse = async (req, resp, next) => {
    try {
        const getAllWareHouse = await wareHouseService.getAllWareHouse();
        const responseData = response(200, "All Ware-House List", getAllWareHouse, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.editWareHouse = async (req, resp, next) => {
    try {
        const editWareHouseQuery = await wareHouseService.editWareHouse(req.body);
        const responseData = response(201, "Update WareHouse Successfully", editWareHouseQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.removeWareHouse = async (req, resp, next) => {
    try {
        const removeWareHouseQuery = await wareHouseService.removeWareHouse(req.body);
        const responseData = response(201, "Remove WareHouse Successfully", removeWareHouseQuery, req);
        resp.status(201).json(responseData);

    } catch (e) {
        next(e);
    }
}