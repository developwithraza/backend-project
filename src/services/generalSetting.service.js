const ConflictError = require("../errors/conflict.error");

class GeneralSetting {
    constructor(generalSettingRepository) {
        this.generalSettingRepository = generalSettingRepository;
    }

    async insertGeneralSetting(req) {
        try {
            const insertGeneralSettingQuery = await this.generalSettingRepository.insertGeneralSetting(req);
            return { _id: insertGeneralSettingQuery._id };
        } catch (error) {
            if (error.message.includes("already exists")) {
                throw new ConflictError(error.message); 
            }
            throw error;
        }
    }

    async updateGeneralSetting(req) {
      try {
         const updateGeneralSettingQuery = await this.generalSettingRepository.updateGeneralSetting(req);
         return {_id:updateGeneralSettingQuery._id}
      } catch (e) {
         throw e;
      }
    }

    async getGeneralSetting(){
      try {
         const getGeneralSettingQuery = await this.generalSettingRepository.getGeneralSetting();
         return getGeneralSettingQuery;
      } catch (e) {
         throw e;
      }
    }
}

module.exports = GeneralSetting;
