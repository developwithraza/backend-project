"use strict";
const { response } = require("../utils/apiResponse");
const SegmentRepository = require("../repositories/segment.repository");
const SegmentService = require("../services/segment.service");

const segmentService = new SegmentService(new SegmentRepository());

module.exports.addNewSegment = async(req,resp,next)=>{
    try{
        const insertNewSegment = await segmentService.addNewSegment(req.body);
        const responseData = response(201,"Inserted Successfully",insertNewSegment,req);
        resp.status(201).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.getAllSegment = async(req,resp,next)=>{
    try{
        const segmentList = await segmentService.segmentList(req.query);
        const responseData = response(200,"Segment List",segmentList,req);
        resp.status(200).json(responseData);
    }catch(e){
        next(e);
    }
}

module.exports.editSegment = async(req, resp, next) => {
    try {
        const editSegmentQuery = await segmentService.editSegment(req.body);
        const responseData = response(201, "Update Segement Successfully", editSegmentQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.removeSegment = async(req, resp, next) => {
    try {
        const removeSegmentQuery = await segmentService.removeSegment(req.body);
        const responseData = response(201, "Remove Segment Successfully", removeSegmentQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}