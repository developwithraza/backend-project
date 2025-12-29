"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewSubCategory = (req, resp, next) => {
    const schema = joi.object({
        subCategoryName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateEditSubCategory = (req, resp, next) => {
    const schema = joi.object({
        subCategoryName: joi.string().required(),
        subCategoryId:joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next(); 
}

module.exports.validateDeleteSubCategory = (req,rep,next) => {
    const schema = joi.object({
        subCategoryId: joi.string().required()
    });
    const { error } = schema.validate(req.params, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}