const mongoose = require("mongoose");


const invoiceDataSchema = new mongoose.Schema({

    companyName: {
        type: String,
        default:"",
    },
    contactNumber: {
        type: String,
        default:"",
    },
    email: {
        type: String,
        default:"",
    },
    address: {
        type: String,
        default:"",
    },
    logoImage: {
        type: String,
    },
    bankName: {
        type: String,
        default: "",
    },
    accountNo: {
        type: String,
        default: "",
    },
    branchNo: {
        type: String,
        default: "",
    },
    ifscCode: {
        type: String,
        default: "",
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
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    isSelectedBank:{
        type:Boolean,
        default:false,
    }
});

const InvoiceData = mongoose.model("crm_invoice_data", invoiceDataSchema);
module.exports = InvoiceData;
