"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewCategory = (req, resp, next) => {
    const schema = joi.object({
        categoryName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateEditCategory = (req, resp, next) => {
    const schema = joi.object({
        categoryName: joi.string().required(),
        categoryId:joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateDeleteCategory = (req, resp, next) => {
    const schema = joi.object({
        categoryId: joi.string().required()
    });
    const { error } = schema.validate(req.params, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}