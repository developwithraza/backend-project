"use strict";
const { response } = require("../utils/apiResponse");

const BatchRepository = require("../repositories/batch.repository");
const BatchService = require("../services/batch.service");

const batchService = new BatchService(new BatchRepository());

module.exports.addNewBatch = async(req,resp,next)=>{
    try{
        const insertNewBatch = await batchService.addNewBatch(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewBatch,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.batchList = async(req,resp,next)=>{
    try{
        const batchList = await batchService.getBatchList(req.query);
        const responseData = response(200,"Batch List",batchList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}


module.exports.editBatch  = async(req, resp, next) => {
    try {
        const editBatchQuery = await batchService.editBatch(req.body);
        const responseData = response(201,"Updated Batch List Successfully",editBatchQuery,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.removeBatch  = async(req, resp, next) => {
    try {
        const removeBatchQuery = await batchService.removeBatch(req.body);
        const responseData = response(201,"Remove Batch List Successfully",removeBatchQuery,req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}