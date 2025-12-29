const httpContext = require("express-http-context");

const { Unit } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require('mongoose');
const conflict = require('../errors/conflict.error');

class UnitRepository {

    async isAlreadyExitsUnit(unitName) {
        try {
            const filter = {
                unitName: unitName.trim().toLowerCase(),
                isActive: true
            };

            const exitsQuery = await Unit.exists(filter).lean();
            return exitsQuery;
        } catch (e) {
            throw e;
        }
    }

    async createUnit(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const insertQuery = await Unit.create({
                unitName: req.unitName.trim().toLowerCase(),
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }


    async getAllUnit(req) {
        try {
            const filter = {
                isActive: true
            }

            if (req.searchData) {
                filter.$or = [
                    { unitName: { $regex: req.searchData, $options: "i" } }
                ];
            }
            const getUnitQuery = await Unit.find(filter).sort({ _id: -1 }).select("_id unitName addedDate").lean()
            return {data:getUnitQuery};
        } catch (e) {
            throw e;
        }
    }


    async editUnit(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const filter = {
                isActive: true,
                _id: req.unitId
            };

            const update = {
                unitName: req.unitName.trim().toLowerCase(),
                modifiedBy: loginDetails.loginId,
            };
            const options = { new: true };
            const editUnitQuery = await Unit.findByIdAndUpdate(filter, update, options);
            return editUnitQuery
        } catch (e) {
            throw e;
        }
    }



      async deleteUnit(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const filter = {
                isActive: true,
                _id: req.unitId
            };

            const update = {
                isActive: false,
                modifiedBy: loginDetails.loginId,
            };
            const options = { new: true };
            const editUnitQuery = await Unit.findByIdAndUpdate(filter, update, options);
            return editUnitQuery
        } catch (e) {
            throw e;
        }
    }
};

module.exports = UnitRepository;