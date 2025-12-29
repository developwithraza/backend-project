const httpContext = require("express-http-context");
const {GeneralSetting} = require('../modals');


class GeneralSettingRepo {

    async insertGeneralSetting(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const existingRecord = await GeneralSetting.findOne();

            if (existingRecord) {
                throw new Error("General setting already exists. Only one record is allowed.");
            }
            const insertQuery = await GeneralSetting.create({
                productTax:req.productTax,
                adminId:loginDetails.loginId,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateGeneralSetting(req){
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id:req.generalSettingId
            };
            const update={
                productTax:req.productTax,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };
            const options = {
                new:true
            };
            const updateQuery = await GeneralSetting.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }

    async getGeneralSetting() {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                // adminId:loginDetails.loginId
                isActive:true,
            }

            const getGeneralSettingQuery = await GeneralSetting.findOne(filter);
            return getGeneralSettingQuery;
        } catch (e) {
            throw e;
        }
    }
}

module.exports = GeneralSettingRepo;