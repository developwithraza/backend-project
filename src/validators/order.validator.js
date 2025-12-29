"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewOrder = (req, resp, next) => {
    const schema = joi.object({
        clientId: joi.string().required(),
        globalGst:joi.number(),
        warehouseId: joi.string().required(),
        totalAmount: joi.number().required(),
        quotationId:joi.string().optional(),
        transportCharge:joi.number().optional(),
        // quotationMessage:joi.string().required(),
        // quotationSubject:joi.string().required(),
        productInfo: joi.array().items(
            joi.object({
                productId: joi.string().required(),
                productGst:joi.number(),
                unitId:joi.string().optional(),
                quantity: joi.number().required(),
                mrpPrice: joi.number().required(),
                sellingPrice: joi.number().required()
            }).unknown(true) // Allows extra fields
        ).min(1).required()
    });

    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateOrderStatus = (req, resp, next) => {
    const paramsSchema = joi.object({
        orderId: joi.string().required()
    });

    const bodySchema = joi.object({
        status: joi.string().required(),
        quantity:joi.number().optional()
    })
    const paramsValidation = paramsSchema.validate(req.params, { abortEarly: false });
    if (paramsValidation.error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }

    const bodyValidation = bodySchema.validate(req.body, { abortEarly: false });
    if (bodyValidation.error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateOrderCancel = (req, resp, next) => {
    const bodySchema = joi.object({
        orderId: joi.string().required()
    });

    const paramsValidation = bodySchema.validate(req.body, { abortEarly: false });

    if (paramsValidation.error) {
        const errorMessage = paramsValidation.error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }

    next();
}
