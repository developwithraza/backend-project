const httpContext = require("express-http-context");
const { Supplier } = require("../modals");
const { defaultPagination } = require("../utils/constants");

class SupplierRepository {

    async isSupplierExist(supplierName) {
        try {
            const filter = {
                supplierName: supplierName,
                isActive: true
            }
            const fetchQuery = await Supplier.findOne(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewSupplier(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Supplier.create({
                supplierName: req.supplierName,
                fullAddress: req.fullAddress,
                email: req.email,
                mobileNo: req.mobileNo,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async getSupplierList(req) {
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
                    { supplierName: { $regex: req.searchData, $options: "i" } },
                    { mobileNo: { $regex: req.searchData, $options: "i" } }
                ]
            }
            
            const [fetchQuery, totalDocuments] = await Promise.all([
                Supplier.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                Supplier.find(filter).countDocuments(filter).lean()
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




    async editSupplier(req) {
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                _id: req.supplierId,
                isActive: true
            }

            const updateQuery = {
                supplierName: req.supplierName,
                mobileNo: req.mobileNo,
                email: req.email,
                fullAddress: req.fullAddress,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };

            const options = { new: true };

            const editSupplierQuery = await Supplier.findByIdAndUpdate(filter, updateQuery, options);
            return editSupplierQuery;
        } catch (e) {
            throw e;
        }
    }



    async removeSupplier(req) {
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                _id: req.supplierId,
                isActive: true
            }

            const updateQuery = {
                isActive: false,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };

            const options = { new: true };

            const removeSupplierQuery = await Supplier.findByIdAndUpdate(filter, updateQuery, options);
            return removeSupplierQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = SupplierRepository;