const mongoose = require('mongoose');
const { invoiceStatus} = require('../utils/constants')
const transactionLogSchema = new mongoose.Schema({
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "crm_client_profile",
        required: true
    },
    status: {
        type: String,
        enum: [invoiceStatus.pending, invoiceStatus.paid, invoiceStatus.unpaid],
        required: true
    },
    invoiceId:{
        type:String,
        required:true
    },
    referenceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"crm_quotations",
        required: true
    },
    message: { type: String },
    isActive: {
        type: Boolean,
        required: true,
        default: true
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
});

const TransactionLog = mongoose.model("crm_transaction_log", transactionLogSchema);
module.exports = TransactionLog;
