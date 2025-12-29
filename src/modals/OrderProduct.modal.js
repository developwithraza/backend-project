const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const order = new mongoose.Schema({
    orderId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_order",
        required: [true, "orderId can not be empty"]
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true, "productId can not be empty"]
    },
    productName: {
        type: String,
        required: [true, "productName can not be empty"]
    },
    productImages: {
        type: [String],
        required: [true, "productImages can not be empty"],
        default: []
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_category",
        required: [true, "categoryId can not be empty"],
    },
    subCategoryId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_sub_category",
        default: null,
    },
    brandId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_brand",
        required: [true, "brandId can not be empty"]
    },
    quantity: {
        type: Number,
        required: true
    },
    mrpPrice: {
        type: Number,
        required: true,
    },
    sellingPrice: {
        type: Number,
        required: true,
    },
     productTax:{
        type:Number,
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
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const Order = mongoose.model("crm_order_product", order);

module.exports = Order;
