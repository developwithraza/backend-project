const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const lead = new mongoose.Schema({
    leadName: {
        type: String,
        trim: true,
        required: [true, "leadName can not be empty"]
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
        enum: [dbStatus.active, dbStatus.inactive, dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const Lead = mongoose.model("crm_lead", lead);

module.exports = Lead;
