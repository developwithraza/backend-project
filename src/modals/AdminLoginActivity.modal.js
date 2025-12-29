const mongoose = require("mongoose");

const adminLoginActivitySchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "crm_admin_profile",
        required: true
    },
    loginTime: {
        type: Date,
        required: true
    },
    logoutTime: {
        type: Date
    },
    workingHours: {
        type: Number, // in hours
        default: 0
    },
    date: {
        type: String, // YYYY-MM-DD
        required: true
    }
});
const loginActivity = mongoose.model("crm_login_activity", adminLoginActivitySchema);
module.exports = loginActivity;
