"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewProduct = (req, resp, next) => {
    const schema = joi.object({
        productName: joi.string().required(),
        productImages: joi.string().optional().allow("",null,0),
        categoryId: joi.string().required(),
        subCategoryId: joi.string().optional().allow("",null,0),
        brandId: joi.string().required(),
        description: joi.string().required(),
        mrpPrice: joi.number().required(),
        sellingPrice: joi.number().required(),
        productTax: joi.number().required(),
        unitId:joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateEditProduct = (req, resp, next) => {
    const schema = joi.object({
        productName: joi.string().required(),
        productImages: joi.string().optional(),
        categoryId: joi.string().required(),
        subCategoryId: joi.string().optional().allow("",null,0),
        brandId: joi.string().required(),
        description: joi.string().required(),
        mrpPrice: joi.number().required(),
        sellingPrice: joi.number().required(),
        productTax: joi.number().required(),
        productId:joi.string().required(),
        unitId:joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}