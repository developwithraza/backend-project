const httpContext = require("express-http-context");
const { WareHouse } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require('mongoose');
const conflict = require('../errors/conflict.error');
class WareHouseRepository {

    async isWareHouseExist(wareHouseName) {
        try {
            const filter = {
                wareHouseName: wareHouseName,
                isActive: true
            }
            const fetchQuery = await WareHouse.findOne(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewWareHouse(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await WareHouse.create({
                wareHouseName: req.wareHouseName,
                fullAddress: req.fullAddress,
                gstNo:req.gstNo,
                mobileNo:req.mobileNo,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseList(req) {
        try {
            const filter = {
                isActive: true
            };

            const currentPage = req.currentPage ? +req.currentPage - 1 : defaultPagination.currentPage;
            const itemsPerPage = req.itemsPerPage ? +req.itemsPerPage : defaultPagination.itemsPerPage;

            const descendingOrder = {
                _id: -1
            };

            if (req.searchData) {
                filter.$or = [
                    { wareHouseName: { $regex: req.searchData, $options: "i" } }
                ];
            }

            const [fetchQuery, totalDocuments] = await Promise.all([
                WareHouse.find(filter).sort(descendingOrder).select("_id wareHouseName fullAddress mobileNo gstNo addedDate").skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                WareHouse.countDocuments(filter).lean()
            ]);

            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }


    async getAllWareHouse() {
        try {
            const filter = {
                status: dbStatus.active,
                isActive: true
            }
            const fetchQuery = await WareHouse.find(filter).select("_id wareHouseName").lean()
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async editWareHouse(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: new mongoose.Types.ObjectId(req.wareHouseId),
                isActive: true
            };

            const update = {
                wareHouseName: req.wareHouseName,
                fullAddress: req.fullAddress,
                gstNo:req.gstNo,
                mobileNo:req.mobileNo,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };

            const options = { new: true };
            const editWareHouseQuery = await WareHouse.findByIdAndUpdate(filter, update, options);
            return editWareHouseQuery;
        } catch (e) {
            throw e;
        }
    }


    async removeWareHouse(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                _id: new mongoose.Types.ObjectId(req.wareHouseId),
                isActive: true
            };
    
            const updateQuery = {
                isActive: false,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date(),
            }
            const options = { new: true };

            const updatedQuery = await WareHouse.findByIdAndUpdate(filter, updateQuery, options);
            return updatedQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = WareHouseRepository;