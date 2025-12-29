"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewSegment = (req, resp, next) => {
    const schema = joi.object({
        segmentName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateEditSegment = (req, resp, next) => {
    const schema = joi.object({
        segmentName: joi.string().required(),
        segmentId: joi.string().required()
    });

    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateRemoveSegment = (req, resp, next) => {
    const schema = joi.object({
        segmentId:joi.string().required(),
    });
    const  {error} = schema.validate(req.body, {abortEarly:false});
    if(error){
        const errorMessage = error.details.map((details) =>  details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

