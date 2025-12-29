const BadRequestError = require("../errors/badRequest.error");
const NotFoundError = require("../errors/notFound.error");
const { quotationStatus } = require("../utils/constants");
const httpContext = require('express-http-context');
const { IMAGE_SERVER } = require("../config/server.config");

class QuotationService {

    constructor(quotationRepository) {
        this.quotationRepository = quotationRepository
    }


    async insertNewQuotation(req) {
        try {
            const productIds = req.productInfo.map(item => item.productId);
            const getProductDetails = await this.quotationRepository.getProductDetails(productIds);
            const productMap = new Map(getProductDetails.map(product => [product._id.toString(), product]));

            const productInfo = req.productInfo.map(item => {
                const productDetails = productMap.get(item.productId);
                    return {
                        productId: item.productId,
                        quantity: item.quantity,
                        mrpPrice: item.mrpPrice,
                        sellingPrice: item.sellingPrice,
                        totalPrice: item.quantity * item.sellingPrice,
                        productTax: item.productTax,
                    }
                })
            req.productInfo = productInfo;
            const insertNewQuotationOrder = await this.quotationRepository.createQuotation(req);
            return { _id: insertNewQuotationOrder._id };
        } catch (e) {
            throw e
        }
    }


    async getQuotation(params) {
        try {
            const getQuotation = await this.quotationRepository.getQuotation(params.quotationId);
            if (!getQuotation) {
                throw new NotFoundError("Quotation Not Found", { quotationId: params.quotationId });
            }
            return getQuotation;
        } catch (e) {
            throw e;
        }
    }


    async quotationList(req) {
        try {
            const getQuotation = await this.quotationRepository.quotationList(req);
            if (!getQuotation) {
                throw new NotFoundError("Quotation Not Found");
            }
            return getQuotation;
        } catch (e) {
            throw e;
        }
    }


    async updateQuotationStatus(params, body) {
        try {
            const getQuotationStatus = await this.quotationRepository.getQuotationStatus(params.quotationId);
            const allowedStatuses = [quotationStatus.draft, quotationStatus.sent, quotationStatus.rejected, quotationStatus.approved];
            if (getQuotationStatus.status === quotationStatus.pending) {
                if (!allowedStatuses.includes(body.status)) {
                    throw new BadRequestError(`${body.status} Status Not Allowed`, { quotationId: params.quotationId });
                }
            }
            const updateQuotationStatus = await this.quotationRepository.updateQuotationStatus(params.quotationId, body.status);
            return { _id: updateQuotationStatus._id };
        } catch (e) {
            throw e;
        }
    }


    async quotationApprovedInvoice(params) {
        try {
            const getQuotationApprovedDetails = await this.quotationRepository.quotationApprovedInvoice(params.invoiceId);
            if (!getQuotationApprovedDetails) {
                throw new NotFoundError("Approved Quotation Not Found", { invoiceId: params.invoiceId });
            }
            return getQuotationApprovedDetails;
        } catch (e) {
            throw e;
        }
    }

    async quotationApprovedInvoiceList(params) {
        try {
            const quotationApprovedInvoiceListQuery = await this.quotationRepository.quotationApprovedInvoiceList(params);
            if (!quotationApprovedInvoiceListQuery) {
                throw new NotFoundError("Approved Quotation List Not Found");
            }
            return quotationApprovedInvoiceListQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateTransactionLogStatus(req) {
        try {
            const updateTransactionLogStatusQuery = await this.quotationRepository.updateTransactionLogStatus(req);
            if (!updateTransactionLogStatusQuery) {
                throw new NotFoundError("Quotation transaction logs List Not Found");
            }
            return { _id: updateTransactionLogStatusQuery._id };
        } catch (e) {
            throw e;
        }
    }

    async quotationsShared(req) {
        try {
            const quotationsSharedQuery = await this.quotationRepository.quotationsShared(req);
            return { _id: quotationsSharedQuery._id };
        } catch (e) {
            throw e;
        }
    }



    async updateQuotation(req) {
        try {
            const updateQuotationQuery = await this.quotationRepository.updateQuotation(req);
            return { _id: updateQuotationQuery._id };
        } catch (e) {
            throw e;
        }
    }


    async quotationDetails(req) {
        try {
            const quotationDetailsQuery = await this.quotationRepository.quotationDetails(req);
            return quotationDetailsQuery;
        } catch (e) {
            throw e;
        }
    }



}


module.exports = QuotationService;
