const httpContext = require("express-http-context");
const { InvoiceData } = require("../modals");
const BadRequestError = require('../errors/badRequest.error');
const NotFound = require('../errors/notFound.error');
class InvoiceRepository {

    async insertInvoiceData(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            // Check if any invoice data already exists
            // const existingActiveData = await InvoiceData.findOne({ isActive: true });

            // if (existingActiveData) {
            //     throw new BadRequestError("Active invoice data already exists. Only one active record allowed.");
            // }
            const insertQuery = await InvoiceData.create({
                companyName: req.companyName,
                contactNumber: req.contactNumber,
                email: req.email,
                address: req.address,
                bankName: req.bankName,
                accountNo: req.accountNo,
                ifscCode: req.ifscCode,
                branchNo: req.branchNo,
                logoImage: req.logoImage,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }


    async getInvoiceData() {
        try {
            const filter = {
                isActive: true
            };

            const pipeline = [
                {
                    $match: filter
                },
                {
                    $sort: { _id: -1 }
                },
                {
                    $project: {
                        logoImage: 1,
                        bankName: 1,
                        branchNo: 1,
                        ifscCode: 1,
                        accountNo: 1,
                        isSelectedBank: 1,
                    }
                }
            ];
            const getInvoiceDataQuery = await InvoiceData.aggregate(pipeline);
            return getInvoiceDataQuery;
        } catch (e) {
            throw e;
        }
    }


    async editInvoiceData(req, files) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.invoiceDataId
            };

            const update = {
                companyName: req.companyName,
                contactNumber: req.contactNumber,
                email: req.email,
                address: req.address,
                bankName: req.bankName,
                accountNo: req.accountNo,
                ifscCode: req.ifscCode,
                branchNo: req.branchNo,
                logoImage:req.logoImage,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };


            const options = { new: true };
            console.log(update,"Update");
            const updatedQuery = await InvoiceData.findByIdAndUpdate(filter, update, options);
            return updatedQuery;
        } catch (e) {
            throw e;
        }
    }


    async inActiveInvoiceData(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                _id: req.invoiceDataId,
            }
            const update = {
                isActive: false,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };

            const options = { new: true };
            const inActiveInvoiceDataQuery = await InvoiceData.findByIdAndUpdate(filter, update, options);
            return inActiveInvoiceDataQuery;
        } catch (e) {
            throw e;
        }
    }


    async showSelectedBankInInvoice(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            // Step 1: Set all banks to isSelectedBank: false
            await InvoiceData.updateMany(
                { isSelectedBank: true },
                {
                    $set: {
                        isSelectedBank: false,
                        modifiedBy: loginDetails.loginId,
                    }
                }
            );

            // Step 2: Set selected bank to isSelectedBank: true
            const update = {
                isSelectedBank: true,
                modifiedBy: loginDetails.loginId,
            };

            const options = { new: true };

            const showSelectedBankInInvoiceQuery = await InvoiceData.findByIdAndUpdate(req.bankId, update, options);
            return showSelectedBankInInvoiceQuery;
        } catch (e) {
            throw e;
        }
    }



   async getInvoiceActiveDetails() {
    try {
        const filter = { isSelectedBank: true };
        const getInvoiceActiveDetailsQuery = await InvoiceData.findOne(filter).select("_id bankName accountNo branchNo ifscCode logoImage").lean();
        if (!getInvoiceActiveDetailsQuery || getInvoiceActiveDetailsQuery.length === 0) {
            throw new Error("No active invoice bank data found");
        }
        return getInvoiceActiveDetailsQuery;
    } catch (e) {
        throw e;
    }
}




};

module.exports = InvoiceRepository;