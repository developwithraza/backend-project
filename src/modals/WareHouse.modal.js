const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const wareHouse = new mongoose.Schema({
    wareHouseName: {
        type: String,
        trim: true,
        required: [true,"wareHouseName can not be empty"]
    },
    fullAddress: {
        type: String,
        trim: true,
        required: [true,"fullAddress can not be empty"]
    },
    mobileNo:{
        type:String,
       required: [true,"mobileNo can not be empty"]
    },
    gstNo:{
        type:String,
        required: [true,"gstNo can not be empty"]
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

const WareHouse = mongoose.model("crm_wareHouse",wareHouse);

module.exports = WareHouse;
