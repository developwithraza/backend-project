const mongoose = require("mongoose");
const { orderStatus, refundStatus } = require("../utils/constants");
const order = new mongoose.Schema({
    clientId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_client_profile",
        required: true
    },
    // quotationSubject: { type: String, required: true },
    // quotationMessage: { type: String, required: true },
    totalAmount: {
        type: Number,
        required: [true, "totalAmount can not be empty"],
    },
    transportCharge: {
        type: Number,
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

    globalGst: {
        type: Number,
    },
    // quotationId: { type: String },
    quotationId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_quotation",
    },
    status: {
        type: String,
        enum: [orderStatus.pending, orderStatus.packed, orderStatus.shipped, orderStatus.delivered, orderStatus.cancelled, orderStatus.returned, orderStatus.partiallyCancelled],
        required: [true, "status can not be empty"],
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    isOrderSend: {
        type: Boolean,
        default: false
    },
    warehouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true, "wareHouse id required"]
    },
    unitId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_unit"
    },
    invoiceId: {
        type: String,
    },
    //added new key
    returnAndRefund: {
        isReturned: { type: Boolean, default: false },
        returnReason: { type: String },
        refundAmount: { type: Number },
        refundStatus: {
            type: String,
            enum: [refundStatus.pending, refundStatus.approved, refundStatus.rejected, refundStatus.refunded],
            default: refundStatus.pending
        },
        returnDate: { type: Date },
        refundDate: { type: Date },
        approvedBy: {
            type: mongoose.Types.ObjectId,
            ref: "crm_admin_profile"
        },
        returnedProducts: [
            {
                productId: { type: mongoose.Types.ObjectId, ref: "crm_product" },
                quantity: Number,
                price: Number
            }
        ]
    },
    exchangeInfo: {
        isExchanged: { type: Boolean, default: false },
        exchangeReason: { type: String },
        exchangedProductId: { type: mongoose.Types.ObjectId, ref: "crm_product" },
        exchangeDate: { type: Date },
        exchangeApprovedBy: {
            type: mongoose.Types.ObjectId,
            ref: "crm_admin_profile"
        }
    }



})

const Order = mongoose.model("crm_order", order);

module.exports = Order;
