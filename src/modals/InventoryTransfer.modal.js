const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const inventoryTransfer = new mongoose.Schema({
    fromWareHouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true, "fromWareHouseId can not be empty"]
    },
    toWareHouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true, "toWareHouseId can not be empty"]
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true, "productId can not be empty"]
    },
    batchId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true, "productId can not be empty"]
    },
    supplierId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_supplier",
        required: [true, "supplierId can not be empty"]
    },
    totalStock: {
        type: Number,
        required: [true, "totalStock can not be empty"]
    },
    addedBy: {
        //here according to the role any one can transfer
        type: mongoose.Types.ObjectId,
        required: [true, "addedBy can not be empty"]
    },
    modifiedBy: {
        //here according to the role any one can transfer
        type: mongoose.Types.ObjectId,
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

const InventoryTransfer = mongoose.model("crm_inventory_transfer", inventoryTransfer);

module.exports = InventoryTransfer;
