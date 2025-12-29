"use strict";
const dateHelper = require("../utils/dateHelper");

const ConflictError = require("../errors/conflict.error");

class BatchService {
    constructor(batchRepository) {
        this.batchRepository = batchRepository;
    }

    async addNewBatch(req, resp) {
        try {
            const isBatchExist = await this.batchRepository.isBatchExist(req.batchName);
            if (isBatchExist) {
                throw new ConflictError("batchName Already Exist", { data: req.batchName });
            }
            const addNewBatch = await this.batchRepository.addNewBatch(req);
            return { _id: addNewBatch._id };
        } catch (e) {
            throw e;
        }
    }

    async getBatchList(req, resp) {
        try {
            const getBatchList = await this.batchRepository.getBatchList(req);
            getBatchList.data = getBatchList.data.map(batch => ({
                ...batch,
                addedDate: dateHelper.getDateInSlash(batch.addedDate)
            }))
            return getBatchList;
        } catch (e) {
            throw e;
        }
    }



    async editBatch(req, resp) {
        try {
           const editBatchQuery = await this.batchRepository.editBatch(req);
           return {_id:editBatchQuery._id} 
        } catch (e) {
           throw e; 
        }
    }



    async removeBatch(req, resp) {
        try {
           const removeBatchQuery = await this.batchRepository.removeBatch(req);
           return {_id:removeBatchQuery._id} 
        } catch (e) {
           throw e; 
        }
    }
}

module.exports = BatchService;