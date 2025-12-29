const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const supplier = new mongoose.Schema({
    supplierName: {
        type: String,
        trim: true,
        required: [true,"wareHouseName can not be empty"]
    },
    mobileNo: {
        type: String,
        required: [true,"mobileNo can not be empty"]
    },
    email: {
        type: String,
        required: [true,"email can not be empty"]
    },
    fullAddress: {
        type: String,
        required: [true,"fullAddress can not be empty"]
    },
    addedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true,"addedBy can not be empty"]
    },
    modifiedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true,"modifiedBy can not be empty"]
    },
    addedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: ()=>new Date()
    },
    modifiedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: ()=>new Date()
    },
    status: {
        type: String,
        required: [true,"status can not be empty"],
        enum: [dbStatus.active,dbStatus.pending,dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const Supplier = mongoose.model("crm_supplier",supplier);

module.exports = Supplier;
