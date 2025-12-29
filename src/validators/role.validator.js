"use strict";
const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateNewRole = (req, resp, next) => {
    const schema = joi.object({
        roleName: joi.string().required(),
        permissions:joi.array().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}



module.exports.validateUpdateRole = (req, resp, next) => {
    const schema = joi.object({
        roleName: joi.string().required(),
        roleId:joi.string().required()
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateNewRolePermission = (req,resp,next)=>{
    const schema = joi.object({
        roleId: joi.string().required(),
        permission: joi.array().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateUpdateRolePermission = (req,resp,next)=>{
    const schema = joi.object({
        roleId: joi.string().required(),
        permissions: joi.array().required(),
    })
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}