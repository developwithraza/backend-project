const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const inventory = new mongoose.Schema({
    wareHouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true,"wareHouseId can not be empty"]
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true,"productId can not be empty"]
    },
    totalStock: {
        type: Number,
        required: [true,"totalStock can not be empty"]
    },
    discrepancyStock: {
        type: Number,
        required: [true,"discrepancyStock can not be empty"],
        default: 0
    },
    reOrderLevel: {
        type: Number,
        required: [true,"reOrderLevel can not be empty"],
        default: 0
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

const Inventory = mongoose.model("crm_inventory",inventory);

module.exports = Inventory;
