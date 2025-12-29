"use strict"
const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const segment = new mongoose.Schema({
    segmentName: {
        type: String,
        trim: true,
        required: [true, "segmentName can not be empty"]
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
        enum: [dbStatus.active, dbStatus.inactive, dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const Segment = mongoose.model("crm_segment", segment);

module.exports = Segment;
