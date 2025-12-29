"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateGeneralSetting = (req, resp, next) => {
    const schema = joi.object({
        productTax: joi.number().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateUpdateGeneralSetting = (req, resp, next) => {
    const schema = joi.object({
        productTax: joi.number().required(),
        generalSettingId:joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}