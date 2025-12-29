const httpContext = require("express-http-context");
const { Batch } = require("../modals");
const { defaultPagination } = require("../utils/constants");


class BatchRepository {

    async isBatchExist(batchName) {
        try {
            const filter = {
                batchName: batchName,
                isActive: true
            }
            const fetchQuery = await Batch.findOne(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewBatch(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Batch.create({
                batchName: req.batchName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async getBatchList(req) {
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
                    { batchName: { $regex: req.searchData, $options: "i" } }
                ]
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                Batch.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                Batch.find(filter).countDocuments(filter).lean()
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




    async editBatch(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.batchId,
                isActive: true
            };


            const updateQuery = {
                batchName: req.batchName,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };

            const editBatchQuery = await Batch.findByIdAndUpdate(filter, updateQuery, options);
            return editBatchQuery;
        } catch (e) {
            throw e;
        }
    }


    async removeBatch(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.batchId,
                isActive: true
            };


            const removeQuery = {
                isActive:false,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };

            const removeBatchQuery = await Batch.findByIdAndUpdate(filter, removeQuery, options);
            return removeBatchQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = BatchRepository;