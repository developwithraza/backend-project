"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewSupplier = (req, resp, next) => {
    const schema = joi.object({
        supplierName: joi.string().required(),
        mobileNo: joi.string().required(),
        email: joi.string().required(),
        fullAddress: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateEditSupplier = (req, resp, next) => {
    const schema = joi.object({
        supplierName: joi.string().required(),
        mobileNo: joi.string().required(),
        email: joi.string().required(),
        fullAddress: joi.string().required(),
        supplierId:joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateRemoveSupplier = (req, resp, next) => {
    const schema = joi.object({
        supplierId:joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}