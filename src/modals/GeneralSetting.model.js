const mongoose = require('mongoose');

const generalSetting = new mongoose.Schema({
    productTax: {
        type: Number,
        required: [true, "productTax can not be empty"]
    },
    adminId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true, "addedBy can not be empty"]
    },
    addedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true, "addedBy can not be empty"]
    },
    modifiedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true, "modifiedBy can not be empty"]
    },
    addedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: () => new Date()
    },
    modifiedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: () => new Date()
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }


});
const GeneralSetting = mongoose.model("crm_general_setting", generalSetting);
module.exports = GeneralSetting;