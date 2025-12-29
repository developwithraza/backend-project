"use strict";

const ConflictError = require("../errors/conflict.error");


class UnitService {

    constructor(unitRepository) {
        this.unitRepository = unitRepository;
    }

    async createUnit(req) {
        try {
            const isUnitExist = await this.unitRepository.isAlreadyExitsUnit(req.unitName);
            if (isUnitExist) {
                throw new ConflictError("Unit Already Exist", { data: req.unitName });
            }
            const addNewUnit = await this.unitRepository.createUnit(req);
            return { _id: addNewUnit._id };
        } catch (e) {
            throw e;
        }
    }
    async getAllUnit(req) {
        try {
            const getUnitQuery = await this.unitRepository.getAllUnit(req);
            return getUnitQuery;
        } catch (e) {
            throw e;
        }
    }



    async editUnit(req) {
        try {
            // const isUnitExist = await this.unitRepository.isAlreadyExitsUnit(req.unitName);
            // if (isUnitExist) {
            //     throw new ConflictError("Unit Already Exist", { data: req.unitName });
            // }
            const addNewUnit = await this.unitRepository.editUnit(req);
            return { _id: addNewUnit._id };
        } catch (e) {
            throw e;
        }
    }



    async deleteUnit(req) {
        try {
            const addNewUnit = await this.unitRepository.deleteUnit(req);
            return { _id: addNewUnit._id };
        } catch (e) {
            throw e;
        }
    }

};

module.exports = UnitService;