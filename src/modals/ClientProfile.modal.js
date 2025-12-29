const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const clientProfile = new mongoose.Schema({
    fullName: {
        type: String,
        trim: true,
        required: [true, "fullName can not be empty"]
    },
    address: {
        type: String,
        trim: true,
        // required: [true, "address can not be empty"]
    },
    clientGstNo:{
        type:String,
        default:""
    },
    companyName: {
        type: String,
        trim: true,
    },
    mobileNo: {
        type: String,
        trim: true,
        // required: [true, "mobileNo can not be empty"]
    },
    email: {
        type: String,
        trim: true,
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
    status: {
        type: String,
        required: [true, "status can not be empty"],
        enum: [dbStatus.active, dbStatus.pending, dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    clientLeadId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_client_lead",
    },
})

const ClientProfile = mongoose.model("crm_client_profile", clientProfile);

module.exports = ClientProfile;
