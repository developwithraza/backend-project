"use strict";
const { response } = require("../utils/apiResponse");
const QuotationRepository = require("../repositories/quotation.repository");
const QuotationService = require("../services/quotation.service");
const quotationService = new QuotationService(new QuotationRepository());
const dateHelper = require("../utils/dateHelper");
const { IMAGE_SERVER } = require("../config/server.config");
module.exports.createQuotation = async (req, resp, next) => {
    console.log("Hello");
    console.log(req.body, "req.body");
    try {
        const insertNewQuotation = await quotationService.insertNewQuotation(req.body);
        const responseData = response(201, "New Quotation Inserted", insertNewQuotation, req);
        resp.status(201).json(responseData);
    } catch (e) {
        console.log(e, "error");
        next(e);
    }
};



module.exports.getQuotation = async (req, resp, next) => {
    try {
        const getQuotationQuery = await quotationService.getQuotation(req.query);
        const firstQuotationData = getQuotationQuery.data[0];

        if (!firstQuotationData || !Array.isArray(firstQuotationData.quotationProducts)) {
            throw new Error("Quotation products not found");
        }

        const formattedQuotations = {
            globalGst: firstQuotationData.globalGst,
            validityDate: dateHelper.getDateInSlash(firstQuotationData.validityDate),
            products: firstQuotationData.quotationProducts.map((item) => {
                const subtotal = item.sellingPrice * item.quantity;
                return {
                    _id: item._id,
                    subtotal,
                    productTax: item.productTax,
                    quantity: item.quantity,
                    mrpPrice: item.mrpPrice,
                    totalPrice: item.totalPrice,
                    productName: item.productName,
                    unitName:item.unitName,
                    sellingPrice: item.sellingPrice,
                    productImages: item.productImages?.length ? item.productImages.map(img => `${process.env.IMAGE_SERVER}/${img.trim().replace(/\\/g, '/')}`) : [],
                };
            })
        };

        const responseData = response(200, "Get Quotation Successfully", {
            clientProfile: firstQuotationData.clientProfile,
            status: firstQuotationData.status,
            transportCharge: firstQuotationData.transportCharge,
            totalAmount: firstQuotationData.totalAmount,
            quotationsProducts: formattedQuotations,
            wareHouseDetails: firstQuotationData.wareHouseDetails
        }, req);

        resp.status(200).json(responseData);
    } catch (e) {
        next(e)
    }
}


module.exports.quotationList = async (req, resp, next) => {
    try {
        const getQuotationQuery = await quotationService.quotationList(req.query);
        getQuotationQuery.data = getQuotationQuery.data.map((item) => {
            return {
                ...item,
                date: dateHelper.getDateInSlash(item.date)
            };
        });

        const responseData = response(200, "Quotation List", getQuotationQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.quotationStatus = async (req, resp, next) => {
    try {
        const updateQuotationStatus = await quotationService.updateQuotationStatus(req.params, req.body);
        const responseData = response(201, "Quotation Status Updated Successfully", updateQuotationStatus, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}




module.exports.quotationApprovedInvoice = async (req, resp, next) => {
    try {

        const getApprovedQuotationQuery = await quotationService.quotationApprovedInvoice(req.query);
        const products = (getApprovedQuotationQuery.products || []).map(product => {
            const updatedImages = (product.productImages || []).map(imgPath => `${IMAGE_SERVER}/${imgPath}`);
            return {
                ...product,
                productImages: updatedImages,
            };
        });

        // Update products in the main object
        getApprovedQuotationQuery.products = products;
        console.log(getApprovedQuotationQuery,"getApprovedQuotationQuery");

        const subtotal = products.reduce((sum, product) => sum + (product.totalPrice || 0), 0);
        const gstRate = getApprovedQuotationQuery.globalGst || 0;

        let gstAmount = 0;
        let productTaxAmount = 0;

        if (gstRate > 0) {
            // If global GST is applied, calculate gstAmount only
            gstAmount = (subtotal * gstRate) / 100;
        } else {
            // Else, calculate product-wise tax
            // console.log(products,"products");
            productTaxAmount = products.reduce((taxSum, product) => {
                const taxRate = product.productTax || 0;
                const taxPerUnit = (product.sellingPrice * taxRate) / 100;
                const totalTaxForProduct = taxPerUnit * product.quantity;
                return taxSum + totalTaxForProduct;
            }, 0);
        }
        console.log(productTaxAmount,"productTaxAmount");

        // Attach calculated values
        // getApprovedQuotationQuery.subtotal = subtotal;
        getApprovedQuotationQuery.date = dateHelper.getDateInSlash(getApprovedQuotationQuery.date);
        getApprovedQuotationQuery.validityDate = dateHelper.getDateInSlash(getApprovedQuotationQuery.validityDate);
        // Only attach the active tax key
        if (gstAmount > 0) {
            getApprovedQuotationQuery.gstAmount = gstAmount;
        } else {
            getApprovedQuotationQuery.totalProductTax = productTaxAmount;
        }
        // getApprovedQuotationQuery.totalAmount+=productTaxAmount;
        const responseData = response(200, "Quotation invoice data successfully", getApprovedQuotationQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.quotationApprovedInvoiceList = async (req, resp, next) => {
    try {
        const getApprovedQuotationQueryList = await quotationService.quotationApprovedInvoiceList(req.query);
        getApprovedQuotationQueryList.data = getApprovedQuotationQueryList.data.map((item) => {
            return {
                ...item,
                date: dateHelper.getDateInSlash(item.date)
            }
        })
        const responseData = response(200, "Quotation invoice List data successfully", getApprovedQuotationQueryList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.updateTransactionLogStatus = async (req, resp, next) => {
    try {
        const updateTransactionLogStatusQuery = await quotationService.updateTransactionLogStatus(req.body);
        const responseData = response(201, "Transaction status updated  successfully", updateTransactionLogStatusQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.quotationsShared = async (req, resp, next) => {
    try {
        const quotationsSharedQuery = await quotationService.quotationsShared(req.body);
        const responseData = response(201, " Quotations Shared Successfully", quotationsSharedQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.updateQuotation = async (req, resp, next) => {
    try {
        const updateQuotationQuery = await quotationService.updateQuotation(req.body);
        const responseData = response(201, " Quotations Update Successfully", updateQuotationQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.quotationDetails = async (req, resp, next) => {
    try {
        const quotationDetailsQuery = await quotationService.quotationDetails(req.query);
         const responseData = response(200, " Quotations Details Successfully", quotationDetailsQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

