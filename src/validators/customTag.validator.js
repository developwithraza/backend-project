"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewCustomTag = (req, resp, next) => {
    const schema = joi.object({
        customTagName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
};

module.exports.validateEditCustomTag = (req, resp, next) => {
    const schema = joi.object({
        customTagName:joi.string().required(),
        customId:joi.string().required()
    })

    const  {error} = schema.validate(req.body, {abortEarly:false});
    if(error){
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateRemoveCustomTag = (req, resp, next) => {
    const schema = joi.object({
        customId:joi.string().required()
    })

    const {error} = schema.validate(req.body, {abortEarly:false});
    if(error){
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}
