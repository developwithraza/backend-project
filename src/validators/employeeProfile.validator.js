const joi = require("joi");

module.exports.validateRegisteration = (req,resp,next) => {
    const schema = joi.object({
        fullName: joi.string().required(),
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