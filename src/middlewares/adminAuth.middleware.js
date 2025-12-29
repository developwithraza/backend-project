"use strict";

const jwt = require("jsonwebtoken");
const httpContext = require("express-http-context");
const UnAuthorize = require("../errors/unAuthorize.error");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const AdminProfileRepository = require("../repositories/adminProfile.repository");
const AdminProfileService = require("../services/adminProfile.service");

const adminProfileService = new AdminProfileService(new AdminProfileRepository());


module.exports.verifyAdminToken = async (req, resp, next) => {
    try{
        if (!(req.headers.authorization)) {
            return next(new UnAuthorize("Authorization Code is Missing"));
        }
        const accessToken = req.headers.authorization;
        const validateToken = jwt.verify(req.headers.authorization, JWT_TOKEN_SALT);
        const fetchAdminProfile = await adminProfileService.getProfileViaId(validateToken.loginId);
        if(accessToken !== fetchAdminProfile.accessToken){
            return next(new UnAuthorize("Invalid Token"));
        }
        httpContext.set("loginDetails", validateToken);
        next();
    }catch(e){
        next(e);
    }
}