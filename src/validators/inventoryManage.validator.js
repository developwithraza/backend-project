"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");
const ConflictError = require("../errors/conflict.error");
const { transferFilter } = require("../utils/constants");

module.exports.validateProductNewStock = (req, resp, next) => {
    const schema = joi.object({
        wareHouseId: joi.string().required(),
        productId: joi.string().required(),
        totalStock: joi.number().required(),
        reOrderLevel: joi.number().required(),
        batchId: joi.string().required(),
        supplierId: joi.string().required(),
        expiryDate: joi.string().optional().allow("", null)
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateInventoryTransfer = (req, resp, next) => {
    const schema = joi.object({
        fromWareHouseId: joi.string().required(),
        toWareHouseId: joi.string().required(),
        productId: joi.string().required(),
        batchId: joi.string().required(),
        supplierId: joi.string().required(),
        totalStock: joi.number().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    if (req.body.fromWareHouseId === req.body.toWareHouseId) {
        throw new ConflictError("Source and Destination Ware-Houses Can not be Same", req.body);
    }
    next();
}


module.exports.validateInventoryAdjustment = (req, resp, next) => {
    const schema = joi.object({
        inventoryId: joi.string().required(),
        wareHouseId: joi.string().required(),
        // productId: joi.string().required(),
        adjustmentType: joi.string().valid("DAMAGE", "LOST", "RETURN").required(),
        quantity: joi.number().required(),
        supplierId: joi.when("adjustmentType", {
            is: joi.valid("LOST", "RETURN"),
            then: joi.string().required(),
            otherwise: joi.forbidden()
        }),
        batchId: joi.when("adjustmentType", {
            is: joi.valid("LOST", "RETURN"),
            then: joi.string().required(),
            otherwise: joi.forbidden()
        }),
        reason: joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateWareHouseTransferFilter = (req, resp, next) => {
    const schema = joi.object({
        transferFilter: joi.string().valid(transferFilter.transferSent, transferFilter.transferReceived).required(),
    })
    const { error } = schema.validate(req.query, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}
