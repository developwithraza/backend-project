const joi = require("joi");
const BadRequestError = require("../errors/badRequest.error");

module.exports.validateRegisteration = (req,resp,next) => {
    const schema = joi.object({
        fullName: joi.string().required(),
        email: joi.string().required(),
        type: joi.string().optional(),
        password: joi.string().required(),
        roleId:joi.string().required(),
    })

    const {error} = schema.validate(req.body, {abortEarly: false});
    if(error){
        const errorMessage = error.details.map((details)=>details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}


module.exports.validateLogin = (req,resp,next) => {
    const schema = joi.object({
        email: joi.string().required(),
        password: joi.string().required()
    })

    const {error} = schema.validate(req.body, {abortEarly: false});
    if(error){
        const errorMessage = error.details.map((details)=>details.message).join(", ");
        throw new BadRequestError(errorMessage);
    }
    next();
}