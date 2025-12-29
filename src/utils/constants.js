"use strict";
const path = require("path");
module.exports.publicFolder = path.join(__dirname, "..", "..", "assests");

module.exports.allowedImageExt = [".jpg", ".png", ".jpeg"];

module.exports.dbStatus = {
    active: "ACTIVE",
    deleted: "DELETED",
    pending: "PENDING",
    inactive: "INACTIVE"
}

module.exports.defaultPagination = {
    currentPage: 0,
    itemsPerPage: 10
}

module.exports.transferFilter = {
    transferSent: "TRANSFER_SENT",
    transferReceived: "TRANSFER_RECEIVED"
}

module.exports.quotationStatus = {
    inquiry: "INQUIRY",
    negotiation: "NEGOTIATION",
    win: "WIN",
    lost: "LOST",
    draft: "DRAFT",
    sent: "SENT",
    approved: "APPROVED",
    rejected: "REJECTED",
    pending: "PENDING",
}

module.exports.orderStatus = {
    pending: "PENDING",
    packed: "PACKED",
    shipped: "SHIPPED",
    delivered: "DELIVERED",
    cancelled: "CANCELLED",
    returned:"RETURNED",
    partiallyCancelled:"PARTIALLY CANCELLED"
}


module.exports.invoiceStatus = {
    paid: "PAID",
    unpaid: "UNPAID",
    pending :'PENDING', 
}
module.exports.refundStatus = {
    pending :'PENDING', 
    approved:'APPROVED', 
    rejected:'REJECTED', 
    refunded:'REFUNDED'
}
