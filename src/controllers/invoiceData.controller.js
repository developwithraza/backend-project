"use strict";
const InvoiceDataRepository = require("../repositories/invoiceData.repository");
const InvoiceDataService = require("../services/invoiceData.service");
const { response } = require("../utils/apiResponse");
const invoiceDataService = new InvoiceDataService(new InvoiceDataRepository());
const { uploadSingleImage } = require("../utils/imageHelper");
const dateHelper = require("../utils/dateHelper");
const BadRequestError = require('../errors/badRequest.error');
const { isImageCorrectFormat } = require('../utils/imageHelper');

module.exports.insertInvoiceData = async (req, resp, next) => {
    try {
        const logoImagePath = await uploadSingleImage(req.files.logoImage, 'invoice-logos');
        req.body.logoImage = logoImagePath;
        const insertInvoiceDataQuery = await invoiceDataService.insertInvoiceData(req.body, req.files);
        const responseData = response(201, "Inserted Invoice Data Successfully", insertInvoiceDataQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
};


module.exports.getInvoiceData = async (req, resp, next) => {
    try {
        const invoice = await invoiceDataService.getInvoiceData();

        const formattedInvoice = invoice.map((item) => ({
            ...item,
            logoImage: `${process.env.IMAGE_SERVER}/${item.logoImage}`
        }));

        const responseData = response(200, "Get Invoice Data Successfully", formattedInvoice, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
};




module.exports.editInvoiceData = async (req, resp, next) => {
    try {
        // if (req.files && req.files.logoImage) {
        //     isImageCorrectFormat(req.files.logoImage);
        // }
        const logoImagePath = await uploadSingleImage(req.files.logoImage, 'invoice-logos');
        req.body.logoImage = logoImagePath;
        const editInvoiceDataQuery = await invoiceDataService.editInvoiceData(req.body, req.files);

        const responseData = response(201, "Update Invoice Data Successfully", editInvoiceDataQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        console.log(e,"Error");
        next(e);
    }
}

module.exports.inActiveInvoiceData = async (req, resp, next) => {
    try {
        const inActiveInvoiceDataQuery = await invoiceDataService.inActiveInvoiceData(req.body);
        const responseData = response(201, "InActive Invoice Successfully", inActiveInvoiceDataQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.showSelectedBankInInvoice = async (req, resp, next) => {
    try {
        const showSelectedBankInInvoiceQuery = await invoiceDataService.showSelectedBankInInvoice(req.body);
        const responseData = response(201, "Active Invoice Successfully", showSelectedBankInInvoiceQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.getInvoiceActiveDetails = async (req, resp, next) => {
    try {
        const getInvoiceActiveDetailsQuery = await invoiceDataService.getInvoiceActiveDetails();
        getInvoiceActiveDetailsQuery.logoImage = `${process.env.IMAGE_SERVER}/${getInvoiceActiveDetailsQuery.logoImage}`
        const responseData = response(200, "Active Invoice Details Successfully", getInvoiceActiveDetailsQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}

