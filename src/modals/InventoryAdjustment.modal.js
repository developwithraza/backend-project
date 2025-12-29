const mongoose = require("mongoose");
const { dbStatus } = require("../utils/constants");


const inventoryAdjustment = new mongoose.Schema({
    inventoryId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_inventory",
        required: [true, "inventoryId can not be empty"]
    },
    wareHouseId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_wareHouse",
        required: [true, "wareHouseId can not be empty"]
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_product",
        required: [true, "productId can not be empty"]
    },
    adjustmentType: {
        type: String,
        enum: ["DAMAGE", "LOST", "RETURN"],
        required: true
    },
    quantity: {
        type: Number,
        required: [true, "totalStock can not be empty"]
    },
    reason: {
        type: String,
        trim: true,
        required: [true, "reason can not be empty"]
    },
    addedBy: {
        //here any one can adjustment according to the role
        type: mongoose.Types.ObjectId,
        required: [true, "addedBy can not be empty"]
    },
    modifiedBy: {
        //here any one can adjustment according to the role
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

const InventoryAdjustment = mongoose.model("crm_inventory_adjustment", inventoryAdjustment);

module.exports = InventoryAdjustment;
