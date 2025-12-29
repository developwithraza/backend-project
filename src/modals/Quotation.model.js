const mongoose = require('mongoose');
const { quotationStatus } = require("../utils/constants");


const quotation = new mongoose.Schema({
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "crm_client_profile", required: true },
    quotationNumber: { type: String, default: "" },
    quotationSubject: { type: String, required: true  },
    quotationMessage: { type: String, required: true  },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: [quotationStatus.pending, quotationStatus.approved, quotationStatus.rejected], default: quotationStatus.pending },
    totalProductAmount: { type: Number, },
    globalGst: { type: Number },
    totalAmount: { type: Number, required: true },
    validityDate: { type: Date, required: true },
    transportCharge: { type: Number, required: true },
    addedBy: { type: mongoose.Types.ObjectId, ref: "crm_admin_profile", required: true },
    modifiedBy: { type: mongoose.Types.ObjectId, ref: "crm_admin_profile" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    isInvoice: { type: Boolean, default: false,},
    warehouseId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "crm_wareHouse", required: true
    },
    unitId:{
       type: mongoose.Schema.Types.ObjectId,
        ref: "crm_unit",
    },
     isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    isQuotationShared:{
        type:Boolean,
        default:false,
    }
});


const Quotation = mongoose.model("crm_quotation", quotation);
module.exports = Quotation;