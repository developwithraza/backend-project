"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewInvoiceData = (req, resp, next) => {
    const schema = joi.object({
        companyName: joi.string().optional(),
        contactNumber: joi.string().optional(),
        email: joi.string().optional(),
        address: joi.string().optional(),
        logoImage: joi.string().optional().allow("", null, 0),
        bankName: joi.string().optional(),
        accountNo: joi.string().optional(),
        branchNo: joi.string().optional(),
        ifscCode: joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateEditInvoiceData = (req, resp, next) => {
    const schema = joi.object({
        companyName: joi.string().optional(),
        contactNumber: joi.string().optional(),
        email: joi.string().optional(),
        address: joi.string().optional(),
        logoImage: joi.string().optional().allow("", null, 0),
        invoiceDataId: joi.string().optional(),
        bankName: joi.string().optional(),
        accountNo: joi.string().optional(),
        branchNo: joi.string().optional(),
        ifscCode: joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}