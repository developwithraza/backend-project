"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const dateHelper = require("../utils/dateHelper");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");

class SegmentService {
    constructor(segmentRepository) {
        this.segmentRepository = segmentRepository;
    }

    async addNewSegment(req, resp) {
        try {
            const isSegmentExist = await this.segmentRepository.isSegmentExist(req.segmentName);
            if (isSegmentExist) {
                throw new ConflictError("Segment Name Already Exist", { data: req.segmentName });
            }
            const insertNewSegment = await this.segmentRepository.addNewSegment(req);
            return { _id: insertNewSegment._id };
        } catch (e) {
            throw e;
        }
    }


    async segmentList(req, resp) {
        const getSegmentList = await this.segmentRepository.segmentList(req);
        getSegmentList.data = getSegmentList.data.map(segment => ({
            ...segment,
            addedDate: dateHelper.getDateInSlash(segment.addedDate)
        }))
        return getSegmentList;
    }


    async editSegment(req, resp) {
        try {
            const editSegmentQuery = await this.segmentRepository.editSegment(req);
            return {_id:editSegmentQuery._id}
        } catch (e) {
            throw e;
        }
    }

    async removeSegment(req, resp) {
        try {
            const removeSegmentQuery = await this.segmentRepository.removeSegment(req);
            return {_id:removeSegmentQuery._id}
        } catch (e) {
            throw e;
        }
    }

}

module.exports = SegmentService;