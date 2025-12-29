"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewClientLead = (req, resp, next) => {
    const schema = joi.object({
        leadId: joi.string().required(),
        clientLeadTitle: joi.string().required(),
        companyName: joi.string().required(),
        leadValue: joi.number().required(),
        fullName: joi.string().required(),
        expectedClosedDate: joi.string().required(),
        address: joi.string().required(),
        mobileNo: joi.string().required(),
        email: joi.string().required(),
        segmentId: joi.string().optional().allow("", null),
        customTagId: joi.string().optional().allow("", null),
        clientLeadDescription: joi.string().optional().allow("", null),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateCustomTag = (req, resp, next) => {
    const paramsSchema = joi.object({
        clientLeadId: joi.string().required()
    });
    const bodySchema = joi.object({
        customTagId: joi.string().required()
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



module.exports.validateClientLeadStatus = (req, resp, next) => {
    const paramsSchema = joi.object({
        clientLeadId: joi.string().required()
    });
    const bodySchema = joi.object({
        status: joi.string().required()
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



module.exports.validateNewClient = (req, resp, next) => {
    const schema = joi.object({
        companyName: joi.string().required(),
        fullName: joi.string().required(),
        address: joi.string().required(),
        mobileNo: joi.string().required(),
        email: joi.string().required(),
        clientGstNo:joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateClientBankDetails = (req, resp, next) => {
    const schema = joi.object({
        clientId:joi.string().required(),
        bankName: joi.string().required(),
        accountNo: joi.string().required(),
        branchNo: joi.string().required(),
        ifscCode: joi.string().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}