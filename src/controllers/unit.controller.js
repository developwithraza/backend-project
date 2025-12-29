"use strict";
const { response } = require("../utils/apiResponse");
const UnitRepository = require("../repositories/unit.repository");
const UnitService = require("../services/unit.service");
const dateHelper = require('../utils/dateHelper');
const unitService = new UnitService(new UnitRepository());

module.exports.createUnit = async (req, resp, next) => {
    try {
        const insertUnit = await unitService.createUnit(req.body);
        const responseData = response(201, "Unit Inserted Successfully", insertUnit);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.getAllUnit = async (req, resp, next) => {
    try {
        const getAllUnitQuery = await unitService.getAllUnit(req.query);
        getAllUnitQuery.data = getAllUnitQuery.data.map((item) => {
            return ({
                ...item,
                unitName: item.unitName
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                    .join(' '),
                addedDate: `${dateHelper.getDateInSlash(item.addedDate)}`
            })
        })
        const responseData = response(200, "Get All Unit Successfully", getAllUnitQuery);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.editUnit = async (req, resp, next) => {
    try {
        const editUnitQuery = await unitService.editUnit(req.body);
        const responseData = response(201, "Updated Unit Successfully", editUnitQuery);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.deleteUnit = async (req, resp, next) => {
    try {
        const deleteUnitQuery = await unitService.deleteUnit(req.body);
        const responseData = response(201, "Inactive Unit Successfully", deleteUnitQuery);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

