// const mongoose = require("mongoose");
// const { dbStatus } = require("../utils/constants");


// const inventoryAudit = new mongoose.Schema({
//     inventoryId: {
//         type: mongoose.Types.ObjectId,
//         ref: "crm_inventory",
//         required: [true,"inventoryId can not be empty"]
//     },
//     wareHouseId: {
//         type: mongoose.Types.ObjectId,
//         ref: "crm_warehouse",
//         required: [true, "wareHouseId can not be empty"]
//     },
//     totalStock: {
//         type: Number,
//         required: [true,"totalStock can not be empty"]
//     },
//     discrepancyStock: {
//         type: Number,
//         required: [true,"discrepancyStock can not be empty"]
//     },
//     addedBy: {
//         //here any one can audit according to the role
//         type: mongoose.Types.ObjectId,
//         required: [true,"addedBy can not be empty"]
//     },
//     modifiedBy: {
//         type: mongoose.Types.ObjectId,
//         required: [true,"modifiedBy can not be empty"]
//     },
//     addedDate: {
//         type: Date,
//         required: [true, "addedDate can not be empty"],
//         default: ()=>new Date()
//     },
//     modifiedDate: {
//         type: Date,
//         required: [true, "addedDate can not be empty"],
//         default: ()=>new Date()
//     },
//     status: {
//         type: String,
//         required: [true,"status can not be empty"],
//         enum: [dbStatus.active,dbStatus.pending,dbStatus.deleted],
//         default: dbStatus.active
//     },
//     isActive: {
//         type: Boolean,
//         required: true,
//         default: true
//     }
// })

// const InventoryAudit = mongoose.model("crm_inventory_audit",inventoryAudit);

// module.exports = InventoryAudit;
