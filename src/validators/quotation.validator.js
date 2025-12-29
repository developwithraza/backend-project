"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");
const { quotationStatus } = require("../utils/constants");

module.exports.validateNewQuotation = (req, res, next) => {
    const schema = joi.object({
        clientId: joi.string().required(),
        globalGst:joi.number(),
        quotationSubject:joi.string().required(),
        quotationMessage:joi.string().required(),
        productInfo: joi.array().items(
            joi.object({
                productId: joi.string().required(),
                quantity: joi.number().integer().positive().required(),
                mrpPrice: joi.number().positive().required(),
                totalProductAmount: joi.number().positive(),
                totalPrice:joi.number().required(),
                productTax: joi.number(),
                sellingPrice: joi.number(),
                unitId: joi.string().optional(),
            })
        ).min(1).required(),

        totalAmount: joi.number().positive().required(),
        productTax: joi.number(),
        discount: joi.number().min(0).default(0),
        totalProductAmount: joi.number(),
        transportCharge:joi.number().required(),
        warehouseId:joi.string().required(),
        quotationNumber:joi.string(),
        status: joi.string().valid(
            quotationStatus.draft,
            quotationStatus.sent,
            quotationStatus.approved,
            quotationStatus.rejected
        ).default(quotationStatus.draft),

        validityDate: joi.date().greater('now').required(),
    });

    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
        return next(new BadRequestError(error.details.map(detail => detail.message).join(", ")));
    }

    next();
};



module.exports.validateQuotationStatus = (req, res, next) => {
    const paramsSchema = joi.object({
        quotationId: joi.string().required(),
    });

    const bodySchema = joi.object({
        status: joi.string().valid(quotationStatus.pending, quotationStatus.approved, quotationStatus.rejected).required(), 
        isInvoice:joi.boolean()
    });

    const paramsValidation = paramsSchema.validate(req.params, { abortEarly: false });
    if (paramsValidation.error) {
        const errorMessage = paramsValidation.error.details.map((details) => details.message).join(", ");
        return next(new BadRequestError(errorMessage));
    }

    const bodyValidation = bodySchema.validate(req.body, { abortEarly: false });
    if (bodyValidation.error) {
        const errorMessage = bodyValidation.error.details.map((details) => details.message).join(", ");
        return next(new BadRequestError(errorMessage));
    }

    next();
};
