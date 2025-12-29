const { Quotation, QuotationProduct, Product, TransactionLog, Inventory } = require("../modals");
const httpContext = require("express-http-context");
const commonHelper = require("../utils/commonHelper");
const { quotationStatus, defaultPagination, invoiceStatus } = require("../utils/constants");
const mongoose = require('mongoose');
const BadRequestError = require('../errors/badRequest.error');
const { http } = require("winston");
class createQuotation {


    async getProductDetails(productIds) {
        try {
            const filter = {
                _id: { $in: productIds }
            }
            const fetchQuery = await Product.find(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }



    async createQuotation(req) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");

            // Creating Quotation inside transaction
            const [quotation] = await Quotation.create(
                [{
                    clientId: req.clientId,
                    quotationNumber: commonHelper.generateQuotationNumber(),
                    totalProductAmount: req.totalProductAmount,
                    globalGst: req.globalGst,
                    transportCharge: req.transportCharge,
                    validityDate: req.validityDate,
                    totalAmount: req.totalAmount,
                    quotationSubject: req.quotationSubject,
                    quotationMessage: req.quotationMessage,
                    status: quotationStatus.pending,
                    warehouseId: req.warehouseId,
                    unitId: req.unitId,
                    addedBy: loginDetails.loginId,
                    modifiedBy: loginDetails.loginId,
                }],
                { session }
            );
            if (!quotation._id) {
                throw Error("Quotation Not Inserted");
            }

            // Creating QuotationProduct inside transaction
            const quotationProduct = req.productInfo.map(item => {
                return {
                    ...item,
                    quotationId: quotation._id,
                    status: quotationStatus.pending,
                    addedBy: loginDetails.loginId,
                    modifiedBy: loginDetails.loginId,
                }
            })
            const insertQuotationProduct = await QuotationProduct.insertMany(quotationProduct, { session });
            if (insertQuotationProduct.length !== req.productInfo.length) {
                throw Error("Quotation Product Not Inserted");
            }

            // Create Transaction Log inside the same transaction
            await TransactionLog.create([{
                clientId: quotation.clientId,
                status: invoiceStatus.pending,
                invoiceId: commonHelper.generateInvoiceNumber(),
                referenceId: quotation._id,
                message: `Quotation #${quotation.quotationNumber} created with total ₹${quotation.totalAmount}.`,
                createdAt: new Date()
            }], { session });


            await session.commitTransaction();
            return quotation;
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            await session.endSession();
        }
    }


    //View Quotation details
    async getQuotation(quotationId) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(quotationId)
            }


            // const aggregationPipeline = [
            //     {
            //         $match: filter
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_client_profiles",
            //             localField: "clientId",
            //             foreignField: "_id",
            //             as: "clientProfile"
            //         }
            //     },
            //     { $unwind: "$clientProfile" },

            //     {
            //         $lookup: {
            //             from: "crm_quotation_products",
            //             localField: "_id",
            //             foreignField: "quotationId",
            //             as: "quotationProducts"
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_products",
            //             localField: "quotationProducts.productId",
            //             foreignField: "_id",
            //             as: "productDetails"
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_warehouses",
            //             localField: "warehouseId",
            //             foreignField: "_id",
            //             as: "wareHouseResult"
            //         }
            //     },
            //     {
            //         $unwind: "$wareHouseResult"
            //     },
            //     {
            //         $addFields: {
            //             quotationProducts: {
            //                 $map: {
            //                     input: "$quotationProducts",
            //                     as: "qp",
            //                     in: {
            //                         $mergeObjects: [
            //                             "$$qp",
            //                             {
            //                                 productDetail: {
            //                                     $arrayElemAt: [
            //                                         {
            //                                             $filter: {
            //                                                 input: "$productDetails",
            //                                                 as: "pd",
            //                                                 cond: { $eq: ["$$pd._id", "$$qp.productId"] }
            //                                             }
            //                                         },
            //                                         0
            //                                     ]
            //                                 }
            //                             }
            //                         ]
            //                     }
            //                 }
            //             }
            //         }
            //     },
            //     {
            //         $project: {
            //             _id: 0,
            //             clientProfile: {
            //                 fullName: "$clientProfile.fullName",
            //                 address: "$clientProfile.address",
            //                 mobileNo: "$clientProfile.mobileNo",
            //                 email: "$clientProfile.email",
            //                 companyName: "$clientProfile.companyName",
            //             },
            //             totalAmount: 1,
            //             status: 1,
            //             validityDate: 1,
            //             globalGst: 1,
            //             transportCharge: 1,
            //             quotationProducts: {
            //                 $map: {
            //                     input: "$quotationProducts",
            //                     as: "qp",
            //                     in: {
            //                         quantity: "$$qp.quantity",
            //                         mrpPrice: "$$qp.mrpPrice",
            //                         sellingPrice: "$$qp.sellingPrice",
            //                         totalPrice: "$$qp.totalPrice",
            //                         productTax: "$$qp.productTax",
            //                         productName: "$$qp.productName",
            //                         productName: {
            //                             $ifNull: ["$$qp.productDetail.productName", "$$qp.productName"]
            //                         },
            //                         productImages: "$$qp.productDetail.productImages"
            //                     }
            //                 }
            //             },
            //             wareHouseDetails: {
            //                 wareHouseName: "$wareHouseResult.wareHouseName",
            //                 fullAddress: "$wareHouseResult.fullAddress",
            //                 mobileNo: "$wareHouseResult.mobileNo",
            //                 gstNo: "$wareHouseResult.gstNo"
            //             }
            //         }
            //     }
            // ]

            const aggregationPipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientProfile"
                    }
                },
                {
                    $unwind: "$clientProfile"
                },
                {
                    $lookup: {
                        from: "crm_quotation_products",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "quotationProducts"
                    }
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "quotationProducts.productId",
                        foreignField: "_id",
                        as: "productDetails"
                    }
                },
                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "warehouseId",
                        foreignField: "_id",
                        as: "wareHouseResult"
                    }
                },
                {
                    $unwind: "$wareHouseResult"
                },
                {
                    $addFields: {
                        quotationProducts: {
                            $map: {
                                input: "$quotationProducts",
                                as: "qp",
                                in: {
                                    $mergeObjects: [
                                        "$$qp",
                                        {
                                            productDetail: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$productDetails",
                                                            as: "pd",
                                                            cond: { $eq: ["$$pd._id", "$$qp.productId"] }
                                                        }
                                                    },
                                                    0
                                                ]
                                            }
                                        }
                                    ]
                                }
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "crm_units",
                        localField: "quotationProducts.productDetail.unitId",
                        foreignField: "_id",
                        as: "unitDetails"
                    }
                },
                {
                    $addFields: {
                        quotationProducts: {
                            $map: {
                                input: "$quotationProducts",
                                as: "qp",
                                in: {
                                    $mergeObjects: [
                                        "$$qp",
                                        {
                                            unitDetail: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$unitDetails",
                                                            as: "ud",
                                                            cond: { $eq: ["$$ud._id", "$$qp.productDetail.unitId"] }
                                                        }
                                                    },
                                                    0
                                                ]
                                            }
                                        }
                                    ]
                                }
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        clientProfile: {
                            fullName: "$clientProfile.fullName",
                            address: "$clientProfile.address",
                            mobileNo: "$clientProfile.mobileNo",
                            email: "$clientProfile.email",
                            companyName: "$clientProfile.companyName"
                        },
                        totalAmount: 1,
                        status: 1,
                        validityDate: 1,
                        globalGst: 1,
                        transportCharge: 1,
                        quotationProducts: {
                            $map: {
                                input: "$quotationProducts",
                                as: "qp",
                                in: {
                                    quantity: "$$qp.quantity",
                                    mrpPrice: "$$qp.mrpPrice",
                                    sellingPrice: "$$qp.sellingPrice",
                                    totalPrice: "$$qp.totalPrice",
                                    productTax: "$$qp.productTax",
                                    productName: {
                                        $ifNull: ["$$qp.productDetail.productName", "$$qp.productName"]
                                    },
                                    productImages: "$$qp.productDetail.productImages",
                                    unitId: "$$qp.productDetail.unitId",
                                    unitName: "$$qp.unitDetail.unitName"
                                }
                            }
                        },
                        wareHouseDetails: {
                            wareHouseName: "$wareHouseResult.wareHouseName",
                            fullAddress: "$wareHouseResult.fullAddress",
                            mobileNo: "$wareHouseResult.mobileNo",
                            gstNo: "$wareHouseResult.gstNo"
                        }
                    }
                }
            ];


            const getQuotationQuery = await Quotation.aggregate(aggregationPipeline);
            console.log(getQuotationQuery, "getQuotationQuery")
            return { data: getQuotationQuery };
        } catch (e) {
            throw e;
        }
    }


    async quotationList(req) {
        try {
            const filter = {
                isActive: true
            }

            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }

            if (req.searchData) {
                filter.$or = [
                    { quotationNumber: { $regex: req.searchData, $options: "i" } },
                ]
            }

            if (req.status) {
                filter.status = { $regex: `^${req.status}$`, $options: 'i' };
            }


            if (req.clientId) {
                filter.clientId = new mongoose.Types.ObjectId(req.clientId);
            }

            const aggregationPipeline = [
                {
                    $match: filter
                },
                {
                    $sort: descendingOrder
                },
                {
                    $skip: currentPage * itemsPerPage
                },
                {
                    $limit: itemsPerPage
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientProfile"
                    }
                },
                {
                    $unwind: "$clientProfile"
                },
                {
                    $lookup: {
                        from: "crm_quotation_products",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "quotationProducts"
                    }
                },
                {
                    $lookup: {
                        from: "crm_transaction_logs",
                        localField: "_id",
                        foreignField: "referenceId",
                        as: "transactionLogs"
                    }
                },
                {
                    $unwind: {
                        path: "$transactionLogs",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "orderResult"
                    }
                },
                {
                    $unwind: {
                        path: "$orderResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        productCount: { $size: "$quotationProducts" },
                        invoiceId: "$transactionLogs._id"
                    }
                },
                {
                    $project: {
                        _id: 1,
                        quotationNumber: 1,
                        date: 1,
                        status: 1,
                        totalAmount: 1,
                        globalGst: 1,
                        productCount: 1,
                        transportCharge: 1,
                        invoiceId: 1,
                        isOrderSend: "$orderResult.isOrderSend",
                        clientProfile: {
                            fullName: "$clientProfile.fullName",
                            _id: "$clientProfile._id",
                            address: "$clientProfile.address",
                            mobileNo: "$clientProfile.mobileNo",
                            companyName: "$clientProfile.companyName",
                            email: "$clientProfile.email",
                            accountNo: "$clientProfile.accountNo",
                            bankName: "$clientProfile.bankName",
                            branchNo: "$clientProfile.branchNo",
                            ifscCode: "$clientProfile.ifscCode",
                            clientGstNo: "$clientProfile.clientGstNo",
                        }
                    }
                }
            ]
            const [fetchQuery, totalDocuments] = await Promise.all([
                Quotation.aggregate(aggregationPipeline),
                Quotation.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage)
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }


    async getQuotationStatus(quotationId) {
        try {
            const filter = {
                _id: quotationId
            };

            const fetchQuery = await Quotation.findById(filter).select("status").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateQuotationStatus(quotationId, status) {
        try {
            const filter = {
                _id: quotationId
            }
            const update = {
                status: status,
                date: new Date(),
            }
            const options = {
                new: true
            }
            const updateQuery = await Quotation.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }

    async quotationApprovedInvoice(invoiceId) {

        try {

            const invoiceData = await TransactionLog.findOne({
                _id: new mongoose.Types.ObjectId(invoiceId)
            })


            const filter = {
                // status: "APPROVED",
                _id: new mongoose.Types.ObjectId(invoiceData.referenceId),
            }

            const aggregationPipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$clientDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "clientDetails._id",
                        foreignField: "clientId",
                        as: "orderResult"
                    }
                },
                {
                    $unwind: {
                        path: "$orderResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_quotation_products",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "quotationProducts"
                    }
                },
                {
                    $unwind: {
                        path: "$quotationProducts",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "quotationProducts.productId",
                        foreignField: "_id",
                        as: "productData"
                    }
                },

                {
                    $lookup: {
                        from: "crm_units",
                        localField: "productData.unitId",
                        foreignField: "_id",
                        as: "unitDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$unitDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $unwind: {
                        path: "$productData",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "warehouseId",
                        foreignField: "_id",
                        as: "wareHouseResult"
                    }
                },
                {
                    $unwind: {
                        path: "$wareHouseResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_transaction_logs",
                        localField: "_id",
                        foreignField: "referenceId",
                        as: "transactionLogs"
                    }
                },
                {
                    $unwind: {
                        path: "$transactionLogs",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        quotationNumber: { $first: "$quotationNumber" },
                        quotationSubject: { $first: "$quotationSubject" },
                        quotationMessage: { $first: "$quotationMessage" },
                        status: { $first: "$status" },
                        date: { $first: "$date" },
                        totalAmount: { $first: "$totalAmount" },
                        isInvoice: { $first: "$isInvoice" },
                        transportCharge: { $first: "$transportCharge" },
                        validityDate: { $first: "$validityDate" },
                        globalGst: { $first: "$globalGst" },
                        // globalGst: { $first: "$orderResult.globalGst" },
                        clientDetails: { $first: "$clientDetails" },
                        warehouseDetails: { $first: "$wareHouseResult" },
                        transactionLogs: { $first: "$transactionLogs" },
                        orderId: { $first: "$orderResult._id" },
                        products: {
                            $addToSet: {
                                productId: "$quotationProducts.productId",
                                unitId: "$productData.unitId",                    // ✅ From productData
                                unitName: "$unitDetails.unitName",
                                quantity: "$quotationProducts.quantity",
                                mrpPrice: "$quotationProducts.mrpPrice",
                                sellingPrice: "$quotationProducts.sellingPrice",
                                totalPrice: "$quotationProducts.totalPrice",
                                productTax: "$quotationProducts.productTax", // this is in ₹, not %
                                productName: "$productData.productName",
                                productImage: "$productData.productImages",
                                description: "$productData.description"
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        quotationNumber: 1,
                        quotationSubject: 1,
                        quotationMessage: 1,
                        status: 1,
                        date: 1,
                        validityDate: 1,
                        totalAmount: 1,
                        subtotal: 1,           //  Add to output
                        totalProductTax: 1,    //  Add to output
                        globalGst: 1,
                        transportCharge: 1,
                        isInvoice: 1,
                        orderId: 1,
                        clientDetails: {
                            clientId: "$clientDetails._id",
                            fullName: "$clientDetails.fullName",
                            email: "$clientDetails.email",
                            mobileNo: "$clientDetails.mobileNo",
                            address: "$clientDetails.address",
                            companyName: "$clientDetails.companyName",
                            clientGstNo: "$clientDetails.clientGstNo",
                        },
                        warehouseDetails: 1,
                        invoiceId: "$transactionLogs.invoiceId",
                        products: {
                            $map: {
                                input: "$products",
                                as: "prod",
                                in: {
                                    productId: "$$prod.productId",
                                    quantity: "$$prod.quantity",
                                    unitId: "$$prod.unitId",
                                    unitName: "$$prod.unitName",
                                    mrpPrice: "$$prod.mrpPrice",
                                    sellingPrice: "$$prod.sellingPrice",
                                    totalPrice: "$$prod.totalPrice",
                                    productImages: "$$prod.productImage",
                                    productTax: {
                                        $cond: {
                                            if: { $gt: ["$globalGst", 0] },
                                            then: 0,
                                            else: "$$prod.productTax"
                                        }
                                    },
                                    productName: "$$prod.productName",
                                    description: "$$prod.description"
                                }
                            }
                        }
                    }
                }
            ];

            const fetchQuery = await Quotation.aggregate(aggregationPipeline);
            return fetchQuery.length > 0 ? fetchQuery[0] : fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async TransactionLogs(req) {
        try {
            const filter = {
                isActive: true,
            }

            const currentPage = +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = { _id: -1 };


            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $sort: descendingOrder
                },
                {
                    $skip: currentPage * itemsPerPage
                },
                {
                    $limit: itemsPerPage
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientResult"
                    }
                },
                {
                    $unwind: "$clientResult"
                },
                {
                    $project: {
                        message: 1,
                        fullName: "$clientResult.fullName",
                        mobileNo: "$clientResult.mobileNo",
                        email: "$clientResult.email",
                        address: "$clientResult.address"
                    }
                }
            ]

            const [fetchQuery, totalDocuments] = await Promise.all([
                TransactionLog.aggregate(aggregatePipeline),
                TransactionLog.countDocuments(filter).lean(),
            ])

            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage }
        } catch (e) {
            throw e;
        }
    }


    async quotationApprovedInvoiceList(req) {
        try {

            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = { _id: -1 };
            const filter = {
                status: "APPROVED",
            };

            const aggregationPipeline = [
                {
                    $match: filter,
                },
                {
                    $sort: descendingOrder
                },
                {
                    $skip: currentPage * itemsPerPage
                },
                {
                    $limit: itemsPerPage
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientResult"
                    }
                },
                { $unwind: "$clientResult" },
                {
                    $lookup: {
                        from: "crm_transaction_logs",
                        localField: "_id",
                        foreignField: "referenceId",
                        as: "transactionLogs"
                    }
                },
                { $unwind: "$transactionLogs" },

                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "OrderResult"
                    }
                },
                { $unwind: "$OrderResult" },
                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "warehouseId",
                        foreignField: "_id",
                        as: "warehouseResult"
                    }
                },
                {
                    $unwind: "$warehouseResult"
                },

                ...(req.status
                    ? [{
                        $match: {
                            "transactionLogs.status": req.status  
                        }
                    }]
                    : []),


                ...(req.warehouseId ? [{
                    $match: {
                        "warehouseResult._id": new mongoose.Types.ObjectId(req.warehouseId)
                    }
                }] : []),

                ...(req.searchData
                    ? [
                        {
                            $match: {
                                $or: [
                                    { quotationNumber: { $regex: req.searchData, $options: "i" } },
                                    { "clientResult.fullName": { $regex: req.searchData, $options: "i" } },
                                    { "clientResult.mobileNo": { $regex: req.searchData, $options: "i" } },
                                    { "transactionLogs.invoiceId": { $regex: req.searchData, $options: "i" } },
                                ]
                            }
                        }
                    ]
                    : []),

                {
                    $project: {
                        _id: "$transactionLogs._id",
                        quotationNumber: 1,
                        totalAmount: 1,
                        totalProductAmount: 1,
                        isInvoice: 1,
                        date: 1,
                        // WarehouseResult: 1,
                        orderId: "$OrderResult._id",
                        warehouseId: "$warehouseResult._id",
                        status: "$transactionLogs.status",
                        invoiceId: "$transactionLogs.invoiceId",
                        clientResult: {
                            fullName: "$clientResult.fullName",
                            address: "$clientResult.address",
                            mobileNo: "$clientResult.mobileNo",
                        }
                    }
                },
            ];

            const [fetchQuery, totalDocuments] = await Promise.all([
                Quotation.aggregate(aggregationPipeline),
                Quotation.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);

            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }


    async updateTransactionLogStatus(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: new mongoose.Types.ObjectId(req.invoiceId)
            };


            const update = {
                status: req.status,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };

            const options = { new: true };
            const updatedQuery = await TransactionLog.findOneAndUpdate(filter, update, options);
            return updatedQuery;
        } catch (e) {
            throw e;
        }
    }



    async quotationsShared(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                _id: req.quotationId
            };

            const update = {
                isQuotationShared: true,
                modifiedBy: loginDetails.loginId,
                updatedAt: new Date(),
            };

            const options = { new: true };

            const quotationsSharedQuery = await Quotation.findByIdAndUpdate(filter, update, options);
            return quotationsSharedQuery;
        } catch (e) {
            throw e;
        }
    }



    async updateQuotation(req) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");

            const filter = {
                _id: req.quotationId
            };

            const update = {
                clientId: req.clientId,
                totalProductAmount: req.totalProductAmount,
                globalGst: req.globalGst,
                transportCharge: req.transportCharge,
                validityDate: req.validityDate,
                totalAmount: req.totalAmount,
                warehouseId: req.warehouseId,
                modifiedBy: loginDetails.loginId,
                updatedAt: new Date()
            };

            const options = { new: true };
            // Step 1: Update main Quotation
            const quotation = await Quotation.findOneAndUpdate(filter, update, options);
            if (!quotation) {
                throw Error("Quotation not found");
            }

            // Step 2: Delete existing QuotationProduct
            await QuotationProduct.deleteMany({ quotationId: quotation._id }, { session });

            // Step 3: Insert updated QuotationProduct
            const quotationProducts = req.productInfo.map(item => ({
                ...item,
                quotationId: quotation._id,
                status: quotationStatus.pending,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            }));
            const insertedProducts = await QuotationProduct.insertMany(quotationProducts, { session });

            if (insertedProducts.length !== req.productInfo.length) {
                throw Error("Failed to insert updated quotation products");
            }

            // Optional Step 4: Add update entry in TransactionLog
            await TransactionLog.findOneAndUpdate(
                { referenceId: quotation._id },
                {
                    $set: {
                        status: invoiceStatus.pending,
                        invoiceId: commonHelper.generateInvoiceNumber(),
                        message: `Quotation #${quotation.quotationNumber} updated with total ₹${quotation.totalAmount}.`,
                        modifiedDate: new Date()
                    }
                },
                { session, new: true }
            );

            await session.commitTransaction();
            return quotation;
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            await session.endSession();
        }
    }


    async quotationDetails(req) {
        try {
            const filter = {
                isActive: true,
                _id: new mongoose.Types.ObjectId(req.quotationId)
            };

            const aggregationPipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_client_profiles",
                        localField: "clientId",
                        foreignField: "_id",
                        as: "clientDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$clientDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "clientDetails._id",
                        foreignField: "clientId",
                        as: "orderResult"
                    }
                },
                {
                    $unwind: {
                        path: "$orderResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_quotation_products",
                        localField: "_id",
                        foreignField: "quotationId",
                        as: "quotationProducts"
                    }
                },
                {
                    $unwind: {
                        path: "$quotationProducts",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "quotationProducts.productId",
                        foreignField: "_id",
                        as: "productData"
                    }
                },
                {
                    $unwind: {
                        path: "$productData",
                        preserveNullAndEmptyArrays: true
                    }
                },

                {
                    $lookup: {
                        from: "crm_units",
                        localField: "productData.unitId",
                        foreignField: "_id",
                        as: "unitDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$unitDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },

                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "warehouseId",
                        foreignField: "_id",
                        as: "wareHouseResult"
                    }
                },
                {
                    $unwind: {
                        path: "$wareHouseResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_transaction_logs",
                        localField: "_id",
                        foreignField: "referenceId",
                        as: "transactionLogs"
                    }
                },
                {
                    $unwind: {
                        path: "$transactionLogs",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        quotationNumber: { $first: "$quotationNumber" },
                        status: { $first: "$status" },
                        date: { $first: "$date" },
                        totalAmount: { $first: "$totalAmount" },
                        isInvoice: { $first: "$isInvoice" },
                        transportCharge: { $first: "$transportCharge" },
                        validityDate: { $first: "$validityDate" },
                        globalGst: { $first: "$orderResult.globalGst" },
                        clientDetails: { $first: "$clientDetails" },
                        warehouseDetails: { $first: "$wareHouseResult" },
                        transactionLogs: { $first: "$transactionLogs" },
                        clientId: { $first: "$clientId" },
                        warehouseId: { $first: "$wareHouseResult._id" },
                        globalGst: { $first: "$globalGst" },
                        products: {
                            $addToSet: {
                                unitId: "$productData.unitId",
                                unitName: "$unitDetails.unitName",
                                productId: "$quotationProducts.productId",
                                quantity: "$quotationProducts.quantity",
                                mrpPrice: "$quotationProducts.mrpPrice",
                                sellingPrice: "$quotationProducts.sellingPrice",
                                totalPrice: "$quotationProducts.totalPrice",
                                productTax: "$quotationProducts.productTax", // this is in ₹, not %
                                productName: "$productData.productName",
                                productImage: "$productData.productImages",
                                description: "$productData.description"
                            }
                        }
                    }
                },

                {
                    $project: {
                        _id: 1,
                        quotationNumber: 1,
                        status: 1,
                        date: 1,
                        validityDate: 1,
                        totalAmount: 1,
                        subtotal: 1,
                        totalProductTax: 1,
                        globalGst: 1,
                        transportCharge: 1,
                        isInvoice: 1,
                        clientId: 1,
                        warehouseId: 1,
                        invoiceId: "$transactionLogs.invoiceId",

                        // Step 1: Calculate totalProductPrice
                        totalProductPrice: {
                            $reduce: {
                                input: "$products",
                                initialValue: 0,
                                in: { $add: ["$$value", "$$this.totalPrice"] }
                            }
                        },

                        // Step 2: Calculate globalGstAmount from totalProductPrice and globalGst %
                        globalGstAmount: {
                            $cond: {
                                if: { $gt: ["$globalGst", 0] },
                                then: {
                                    $round: [
                                        {
                                            $divide: [{
                                                $multiply: ["$globalGst", {
                                                    $reduce: {
                                                        input: "$products",
                                                        initialValue: 0,
                                                        in: { $add: ["$$value", "$$this.totalPrice"] }
                                                    }
                                                }]
                                            }, 100]
                                        },
                                        2
                                    ]
                                },
                                else: 0
                            }
                        },

                        // Products
                        products: {
                            $map: {
                                input: "$products",
                                as: "prod",
                                in: {
                                    unitId: "$$prod.unitId",
                                    unitName: "$$prod.unitName",
                                    productId: "$$prod.productId",
                                    quantity: "$$prod.quantity",
                                    mrpPrice: "$$prod.mrpPrice",
                                    sellingPrice: "$$prod.sellingPrice",
                                    totalPrice: "$$prod.totalPrice",
                                    productImages: "$$prod.productImage",
                                    productTax: {
                                        $cond: {
                                            if: { $gt: ["$globalGst", 0] },
                                            then: 0,
                                            else: "$$prod.productTax"
                                        }
                                    },
                                    productName: "$$prod.productName",
                                    description: "$$prod.description"
                                }
                            }
                        }
                    }
                }

            ];



            // const aggregationPipeline = [
            //     {
            //         $match: filter
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_client_profiles",
            //             localField: "clientId",
            //             foreignField: "_id",
            //             as: "clientDetails"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$clientDetails",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_orders",
            //             localField: "clientDetails._id",
            //             foreignField: "clientId",
            //             as: "orderResult"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$orderResult",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_quotation_products",
            //             localField: "_id",
            //             foreignField: "quotationId",
            //             as: "quotationProducts"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$quotationProducts",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_products",
            //             localField: "quotationProducts.productId",
            //             foreignField: "_id",
            //             as: "productData"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$productData",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_units",
            //             localField: "productData.unitId",
            //             foreignField: "_id",
            //             as: "unitDetails"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$unitDetails",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_warehouses",
            //             localField: "warehouseId",
            //             foreignField: "_id",
            //             as: "wareHouseResult"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$wareHouseResult",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_transaction_logs",
            //             localField: "_id",
            //             foreignField: "referenceId",
            //             as: "transactionLogs"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$transactionLogs",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $group: {
            //             _id: "$_id",
            //             quotationNumber: { $first: "$quotationNumber" },
            //             status: { $first: "$status" },
            //             date: { $first: "$date" },
            //             totalAmount: { $first: "$totalAmount" },
            //             isInvoice: { $first: "$isInvoice" },
            //             transportCharge: { $first: "$transportCharge" },
            //             validityDate: { $first: "$validityDate" },
            //             globalGst: { $first: "$orderResult.globalGst" },
            //             clientDetails: { $first: "$clientDetails" },
            //             warehouseDetails: { $first: "$wareHouseResult" },
            //             transactionLogs: { $first: "$transactionLogs" },
            //             clientId: { $first: "$clientId" },
            //             warehouseId: { $first: "$wareHouseResult._id" },
            //             globalGst: { $first: "$globalGst" },
            //             products: {
            //                 $addToSet: {
            //                     unitId: "$productData.unitId",
            //                     unitName: "$unitDetails.unitName",
            //                     productId: "$quotationProducts.productId",
            //                     quantity: "$quotationProducts.quantity",
            //                     mrpPrice: "$quotationProducts.mrpPrice",
            //                     sellingPrice: "$quotationProducts.sellingPrice",
            //                     totalPrice: "$quotationProducts.totalPrice",
            //                     productTax: "$quotationProducts.productTax", // this is in ₹, not %
            //                     productName: "$productData.productName",
            //                     productImage: "$productData.productImages",
            //                     description: "$productData.description"
            //                 }
            //             }
            //         }
            //     },

            //     {
            //         $project: {
            //             _id: 1,
            //             quotationNumber: 1,
            //             status: 1,
            //             date: 1,
            //             validityDate: 1,
            //             totalAmount: 1,
            //             subtotal: 1,
            //             totalProductTax: 1,
            //             globalGst: 1,
            //             transportCharge: 1,
            //             isInvoice: 1,
            //             clientId: 1,
            //             warehouseId: 1,
            //             invoiceId: "$transactionLogs.invoiceId",

            //             // Step 1: Calculate totalProductPrice
            //             totalProductPrice: {
            //                 $reduce: {
            //                     input: "$products",
            //                     initialValue: 0,
            //                     in: { $add: ["$$value", "$$this.totalPrice"] }
            //                 }
            //             },

            //             // Step 2: Calculate globalGstAmount from totalProductPrice and globalGst %
            //             globalGstAmount: {
            //                 $cond: {
            //                     if: { $gt: ["$globalGst", 0] },
            //                     then: {
            //                         $round: [
            //                             {
            //                                 $divide: [{
            //                                     $multiply: ["$globalGst", {
            //                                         $reduce: {
            //                                             input: "$products",
            //                                             initialValue: 0,
            //                                             in: { $add: ["$$value", "$$this.totalPrice"] }
            //                                         }
            //                                     }]
            //                                 }, 100]
            //                             },
            //                             2
            //                         ]
            //                     },
            //                     else: 0
            //                 }
            //             },

            //             // Products
            //             products: {
            //                 $map: {
            //                     input: "$products",
            //                     as: "prod",
            //                     in: {
            //                         productId: "$$prod.productId",
            //                         unitId: "$$prod.unitId",
            //                         unitName: "$$prod.unitName",
            //                         quantity: "$$prod.quantity",
            //                         mrpPrice: "$$prod.mrpPrice",
            //                         sellingPrice: "$$prod.sellingPrice",
            //                         totalPrice: "$$prod.totalPrice",
            //                         productImages: "$$prod.productImage",
            //                         productTax: {
            //                             $cond: {
            //                                 if: { $gt: ["$globalGst", 0] },
            //                                 then: 0,
            //                                 else: "$$prod.productTax"
            //                             }
            //                         },
            //                         productName: "$$prod.productName",
            //                         description: "$$prod.description"
            //                     }
            //                 }
            //             }
            //         }
            //     }

            // ]
            const quotationDetailsQuery = await Quotation.aggregate(aggregationPipeline);
            return quotationDetailsQuery.length > 0 ? quotationDetailsQuery[0] : quotationDetailsQuery;

        } catch (e) {
            throw e;
        }
    }


}


module.exports = createQuotation;
