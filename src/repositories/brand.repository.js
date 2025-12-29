const httpContext = require("express-http-context");
const { Brand } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require('mongoose');

class BrandRepository {

    async insertNewBrand(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Brand.create({
                brandName: req.brandName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async isBrandExist(brandName) {
        try {
            const filter = {
                brandName: brandName,
                isActive: true
            }
            const existsQuery = await Brand.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async brandList(req) {
        try {
            const filter = {
                isActive: true
            }
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }

            if (req.searchData) {
                filter.$or = [
                    { brandName: { $regex: req.searchData, $options: "i" } }
                ]
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                Brand.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                Brand.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return {
                data: fetchQuery,
                totalPage
            };
        } catch (e) {
            throw e;
        }
    }

    async allBrandList() {
        try {
            const filter = {
                status: dbStatus.active,
                isActive: true
            }
            const fetchQuery = await Brand.find(filter).select("brandName _id").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async deleteBrand(brandId) {
        try {
            const filter = {
                _id: brandId
            }
            const update = {
                isActive: false
            }
            const options = {
                new: true
            }
            const updateQuery = await Brand.findByIdAndUpdate(filter, update, options).lean();
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }



    async editBrand(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: new mongoose.Types.ObjectId(req.brandId),
                isActive: true
            }

            const update = {
                brandName: req.brandName,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date(),
            };

            const options = { new: true };
            const editBrandQuery = await Brand.findByIdAndUpdate(filter, update, options);
            return editBrandQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = BrandRepository;