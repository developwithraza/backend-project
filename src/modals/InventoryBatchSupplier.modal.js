const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");

//on same inventory with same supplier and same batch can come in multiple.
const inventoryBatchSupplier = new mongoose.Schema({
    inventoryId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_inventory",
        required: [true,"inventoryId can not be empty"]
    },
    batchId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true,"productId can not be empty"]
    },
    supplierId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_supplier",
        required: [true,"supplierId can not be empty"]
    },
    wareHouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true,"wareHouseId can not be empty"]
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true,"productId can not be empty"]
    },
    expiryDate: {
        type: Date,
        default: null
    },
    totalStock: {
        type: Number,
        required: [true,"totalStock can not bt empty"]
    },
    addedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true,"addedBy can not be empty"]
    },
    modifiedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
        required: [true,"modifiedBy can not be empty"]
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
    status: {
        type: String,
        required: [true,"status can not be empty"],
        enum: [dbStatus.active,dbStatus.pending,dbStatus.deleted],
        default: dbStatus.active
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
})

const InventoryBatchSupplier = mongoose.model("crm_inventory_batch_supplier",inventoryBatchSupplier);

module.exports = InventoryBatchSupplier;
