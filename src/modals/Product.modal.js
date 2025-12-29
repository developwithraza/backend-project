const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const product = new mongoose.Schema({
    productName: {
        type: String,
        trim: true,
        required: [true, "productName can not be empty"]
    },
    productImages: {
        type: [String],
        // required: [true, "productImages can not be empty"],
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_category",
        required: [true, "categoryId can not be empty"],
    },
     unitId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_unit",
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
    description: {
        type: String,
        trim: true,
        required: [true, "description can not be empty"]
    },
    mrpPrice: {
        type: Number,
        required: [true,"costPrice can not be empty"]
    },
    sellingPrice: {
        type: Number,
        required: [true,"sellingPrice can not be empty"]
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
        enum: [dbStatus.active, dbStatus.pending, dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const Product = mongoose.model("crm_product", product);

module.exports = Product;
