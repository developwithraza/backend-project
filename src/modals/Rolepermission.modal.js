const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const rolePermission = new mongoose.Schema({
    roleId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_role",
        required: [true, "roleId can not be empty"]
    },
    permission: {
        type: [String],
        required: [true, "permission can not be empty"],
        default: []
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
    accessToken: {
        type: String,
        default: null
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
    }
})

const RolePermission = mongoose.model("crm_role_permission", rolePermission);

module.exports = RolePermission;
