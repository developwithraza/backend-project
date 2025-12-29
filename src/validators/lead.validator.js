"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewLead = (req, resp, next) => {
    const schema = joi.object({
        leadName: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}

module.exports.validateCustomLead = (req, resp, next) => {
    const schema = joi.object({
        leadName: joi.string().required(),
        clientLeadTitle: joi.string().required(),
        clientLeadDescription: joi.string().required(),
        companyName: joi.string().required(),
        expectedClosedDate: joi.string().required(),
        queryType: joi.string().required(),
        senderName: joi.string().required(),
        senderMobile: joi.string().required(),
        senderEmail: joi.string().required(),
        senderAddress: joi.string().required(),
        senderCity: joi.string().required(),
        senderState: joi.string().required(),
        customTagNameId: joi.string().required(),
    });
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
}



module.exports.validateInActiveLead = (req, resp, next) => {
    const schema = joi.object({
        leadListId: joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateUpdateLeadDetails = (req, resp,next) => {
    const schema = joi.object({
        clientLeadId: joi.string().required(),
        remarks:joi.string().optional(),
        isCallConnected:joi.boolean().optional(),
        followUpDate:joi.string().optional(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


