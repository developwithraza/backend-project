"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewBrand = (req, resp, next) => {
    const schema = joi.object({
        brandName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateEditBrand = (req, resp, next) => {
    const schema = joi.object({
        brandName: joi.string().required(),
        brandId:joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateDeleteBrand = (req, resp, next) => {
    const schema = joi.object({
        brandId: joi.string().required()
    })
    const { error } = schema.validate(req.params, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}