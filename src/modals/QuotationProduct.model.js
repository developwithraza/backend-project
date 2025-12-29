const mongoose = require('mongoose');

const quotationProduct = new mongoose.Schema({
    quotationId: {
        type: mongoose.Types.ObjectId,
        ref: 'crm_quotation', 
        required: true
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: 'crm_order_products', 
        required: true
    },
    quantity: { type: Number, required: true },
    mrpPrice: { type: Number, required: true },
    totalPrice: { type: Number, } ,
    sellingPrice:{type:Number, required:true},
    productTax:{type:Number}
});

const QuotationProduct = mongoose.model("crm_quotation_product", quotationProduct);
module.exports = QuotationProduct;
