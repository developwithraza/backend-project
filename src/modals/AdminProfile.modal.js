const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");

const adminProfile = new mongoose.Schema({
    fullName: {
        type: String,
        trim: true,
        required: [true, "fullName can not be empty"]
    },
    email: {
        type: String,
        trim: true,
        required: [true,"email can not be empty"]
    },
    password: {
        type: String,
        required: [true,"password can not be empty"]
    },
    type: {
        type: String,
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
    accessToken: {
        type: String,
        default: null
    },
    status: {
        type: String,
        required: [true,"status can not be empty"],
        enum: [dbStatus.active,dbStatus.inactive],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    roleId: { 
        type: mongoose.Types.ObjectId, 
        ref: 'Role' 
    },
})

const AdminProfile = mongoose.model("crm_admin_profile",adminProfile);

module.exports = AdminProfile;
