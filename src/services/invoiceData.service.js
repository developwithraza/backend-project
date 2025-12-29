const ConflictError = require("../errors/conflict.error");
const NotFound = require('../errors/notFound.error');

class InvoiceDataService {
    constructor(invoiceDataRepository) {
        this.invoiceDataRepository = invoiceDataRepository
    }

    async insertInvoiceData(req) {
        try {
            const insertInvoiceDataQuery = await this.invoiceDataRepository.insertInvoiceData(req);
            return { _id: insertInvoiceDataQuery._id }
        } catch (e) {
            throw e
        }
    }




    async getInvoiceData() {
        try {
            const getInvoiceData = await this.invoiceDataRepository.getInvoiceData();
            if (!getInvoiceData) {
                throw new NotFound("Data not found")
            }
            return getInvoiceData;
        } catch (e) {
            throw e;
        }
    }

    async editInvoiceData(req) {
        try {
            const editInvoiceDataQuery = await this.invoiceDataRepository.editInvoiceData(req);
            return { _id: editInvoiceDataQuery._id }
        } catch (e) {
            throw e;
        }
    }


    async inActiveInvoiceData(req) {
        try {
            const inActiveInvoiceDataQuery = await this.invoiceDataRepository.inActiveInvoiceData(req);
            return { _id: inActiveInvoiceDataQuery._id }
        } catch (e) {
            throw e;
        }
    }


    async showSelectedBankInInvoice(req) {
        try {
            const showSelectedBankInInvoiceQuery = await this.invoiceDataRepository.showSelectedBankInInvoice(req);
            return { _id: showSelectedBankInInvoiceQuery._id }
        } catch (e) {
            throw e;
        }
    }



    async getInvoiceActiveDetails(req){
        try {
            const getInvoiceActiveDetailsQuery = await this.invoiceDataRepository.getInvoiceActiveDetails();
            return getInvoiceActiveDetailsQuery
        } catch (e) {
            throw e;
        }
    }



};


module.exports = InvoiceDataService;
