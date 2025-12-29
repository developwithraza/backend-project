"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewWareHouse = (req, resp, next) => {
    const schema = joi.object({
        wareHouseName: joi.string().required(),
        fullAddress: joi.string().required(),
        gstNo:joi.string().required(),
        mobileNo:joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateEditWareHouse = (req, resp, next) => {
    const schema = joi.object({
        wareHouseName: joi.string().required(),
        fullAddress: joi.string().required(),
        wareHouseId:joi.string().required(),
        gstNo:joi.string().required(),
        mobileNo:joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateDeleteWareHouse = (req, resp, next) => {
    const schema = joi.object({
        wareHouseId: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}