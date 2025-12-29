const httpContext = require("express-http-context");
const { Order, OrderProduct, Product, Inventory, ClientProfile, Quotation, QuotationProduct } = require("../modals");
const mongoose = require("mongoose");
const { ObjectId } = require('mongodb');
const commonHelper = require("../utils/commonHelper");
const { orderStatus, refundStatus, defaultPagination, dbStatus } = require("../utils/constants");
const BadRequestError = require('../errors/badRequest.error');
class OrderRepository {


    async getOrderAllProductName(productIds) {
        try {
            const filter = {
                _id: { $in: productIds }
            }
            const fetchQuery = await Product.find(filter).lean();
            return fetchQuery;
        } catch (e) {

        }
    }

    async newOrder(req) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            const [insertedObject] = await Order.create(
                [{
                    clientId: req.clientId,
                    totalAmount: req.totalAmount,
                    transportCharge: req.transportCharge,
                    warehouseId: req.warehouseId,
                    quotationId: req.quotationId,
                    globalGst: req.globalGst,
                    status: orderStatus.pending,
                    invoiceId: commonHelper.generateInvoiceNumber(),
                    addedBy: loginDetails.loginId,
                    modifiedBy: loginDetails.loginId
                }],
                { session }
            );
            if (!insertedObject._id) {
                throw new Error("Order Id Not Created");
            }

            req.productInfo = req.productInfo.map(product => ({
                orderId: insertedObject._id,
                productId: product.productId,
                unitId: product.unitId,
                productName: product.productName,
                categoryId: product.categoryId,
                productTax: product.productTax,
                subCategoryId: product.subCategoryId || null,
                brandId: product.brandId,
                quantity: product.quantity,
                mrpPrice: product.mrpPrice,
                sellingPrice: product.sellingPrice,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            }));
            const insertManyObject = await OrderProduct.insertMany(req.productInfo, { session });
            if (insertManyObject.length !== req.productInfo.length) {
                throw new Error("Multiple Order Product Not Inserted");
            }
            await session.commitTransaction();
            return insertedObject;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }

    async orderList(req) {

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
                    { fullName: { $regex: req.searchData, $options: "i" } }
                ];
            }



            if (req.status) {
                filter.status = req.status;
            }



            const aggregatePipeline = [
                {
                    $match: {
                        isActive: true,
                        ...(req.status && { status: req.status }),

                    }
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
                    $lookup: {
                        from: "crm_quotations",
                        let: { qId: "$quotationId" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: { $eq: ["$_id", "$$qId"] }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    warehouseId: 1
                                }
                            }
                        ],
                        as: "quotationData"
                    }
                },

                {
                    $addFields: {
                        wareHouseId: { $arrayElemAt: ["$quotationData.warehouseId", 0] },
                        fullName: {
                            $arrayElemAt: ["$clientProfile.fullName", 0]
                        },
                        mobileNo: {
                            $arrayElemAt: ["$clientProfile.mobileNo", 0]
                        }
                    }
                },

                ...(req.warehouseId ? [
                    {
                        $match: {
                            wareHouseId: new mongoose.Types.ObjectId(req.warehouseId)
                        }
                    }
                ] : []),

                ...(req.searchData
                    ? [
                        {
                            $match: {
                                $or: [
                                    { fullName: { $regex: req.searchData, $options: "i" } },
                                    { mobileNo: { $regex: req.searchData, $options: "i" } }
                                ]
                            }
                        }
                    ]
                    : []),

                {
                    $lookup: {
                        from: "crm_order_products",
                        let: { orderId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$orderId", "$$orderId"] },
                                            { $eq: ["$isActive", true] }
                                        ]
                                    }
                                }
                            },
                            {
                                $count: "productCount"
                            }
                        ],
                        as: "totalProducts"
                    }
                },
                {
                    $set: {
                        totalProducts: {
                            $ifNull: [{ $first: "$totalProducts.productCount" }, 0]
                        }
                    }
                },
                {
                    $unset: ["quotationData", "clientProfile"]
                },
                { $sort: descendingOrder },
                { $skip: currentPage * itemsPerPage },
                { $limit: itemsPerPage },
            ];

            const [fetchQuery, totalDocuments] = await Promise.all([
                Order.aggregate(aggregatePipeline),
                Order.countDocuments(filter).lean()
            ]);

            const totalPage = Math.ceil(totalDocuments / itemsPerPage)
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }

    async particularOrder(orderId) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(orderId)
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_order_products",
                        localField: "_id",
                        foreignField: "orderId",
                        as: "productInfo"
                    }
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
                    $addFields: {
                        clientProfile: {
                            $arrayElemAt: ["$clientProfile", 0]
                        }
                    }
                },
                {
                    $project: {
                        totalAmount: 1,
                        globalGst: 1,
                        status: 1,
                        refundAmount: "$returnAndRefund.refundAmount",
                        returnDate: "$returnAndRefund.returnDate",
                        productInfo: {
                            productId: 1,
                            productName: 1,
                            productImages: 1,
                            quantity: 1,
                            mrpPrice: 1,
                            sellingPrice: 1,
                        },
                        clientProfile: {
                            fullName: 1,
                            address: 1,
                            mobileNo: 1,
                            email: 1,
                        }
                    }
                }
            ];

            const fetchQuery = await Order.aggregate(aggregatePipeline);
            return fetchQuery[0];
        } catch (e) {
            throw e;
        }
    }

    async getOrderStatus(orderId) {
        try {
            const filter = {
                _id: orderId
            }
            const fetchQuery = await Order.findById(filter).select("status").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async getOrder(orderId) {
        try {
            const orderFilter = { _id: new ObjectId(orderId) };
            const orderProductFilter = { orderId: new ObjectId(orderId) };

            const [order, orderProducts] = await Promise.all([
                Order.findOne(orderFilter).select("status totalAmount").lean(),
                OrderProduct.find(orderProductFilter).select("productId productName quantity sellingPrice").lean()
            ]);
            return { ...order, items: orderProducts || [] };
        } catch (e) {
            throw e;
        }
    }



    async getOrderProductQuantity(orderId) {
        try {
            const filter = {
                orderId: orderId,
                status: dbStatus.active
            };
            const fetchQuery = await OrderProduct.find(filter).select("productId quantity").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async reduceProductQuantity(productId, quantity) {

        try {
            const filter = {
                productId: new ObjectId(productId),
                totalStock: { $gte: quantity }
            };
            const update = {
                $inc: { totalStock: -quantity }
            };
            console.log(filter, "Filter");
            console.log(update, "Update");

            const options = { new: true };
            const updatedProduct = await Inventory.findOneAndUpdate(filter, update, options);
            console.log(updatedProduct, "updatedProduct");
            return updatedProduct;
        } catch (e) {
            throw e;
        }
    }

    async increaseProductQuantity(productId, quantity) {
        try {

            const filter = { productId: new ObjectId(productId) };
            const update = { $inc: { totalStock: quantity } };
            const options = { new: true };

            const updatedProduct = await Inventory.findOneAndUpdate(filter, update, options);
            return updatedProduct;
        } catch (e) {
            throw e;
        }
    }


    // This function processes a full refund when an order is completely canceled.
    async refundOrder(orderId, amount) {
        try {
            const filter = { _id: new ObjectId(orderId) };
            const update = {
                $set: { status: orderStatus.cancelled },
                $inc: { refundedAmount: amount }
            };
            const options = { new: true };
            const updatedOrder = await Order.findOneAndUpdate(filter, update, options);
            return updatedOrder;
        } catch (e) {
            throw e;
        }
    }

    //This function processes a partial refund when specific items are canceled.
    async refundPartial(orderId, amount) {
        try {
            const filter = { _id: new ObjectId(orderId) };
            const update = { $inc: { refundedAmount: amount } };
            const options = { new: true };

            const updatedOrder = await Order.findOneAndUpdate(filter, update, options);
            return updatedOrder;
        } catch (e) {
            throw e;
        }
    }
    //If only some items are canceled, this function updates the remaining items in the order.

    async updateOrderItems(orderId, updatedItems) {
        try {
            const filter = { _id: new ObjectId(orderId) };
            const update = { $set: { items: updatedItems } };
            const options = { new: true };

            const updatedOrder = await OrderProduct.findOneAndUpdate(filter, update, options);
            return updatedOrder;
        } catch (e) {
            throw e;
        }
    }


    async updateOrderStatus(orderId, status) {
        try {

            const filter = {
                _id: orderId
            }
            const update = {
                status: status,
                modifiedDate: new Date()
            }
            const options = {
                new: true
            }
            const updateQuery = await Order.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async updateOrder(orderId, status) {
        try {

            const filter = {
                _id: orderId
            }
            const update = {
                status: status
            }
            const options = {
                new: true
            }
            const updateQuery = await Order.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }

    async getCustomerProfileWithOrders(req) {
        try {
            const filter = {
                isActive: true,
            }
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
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
                        from: "crm_orders",
                        localField: "_id",
                        foreignField: "clientId",
                        as: "orders"
                    }
                },
                {
                    $unwind: {
                        path: "$orders",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_order_products",
                        let: { orderId: "$orders._id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: { $eq: ["$orderId", "$$orderId"] }
                                }
                            },
                            {
                                $project: {
                                    _id: 1,
                                    productName: 1,
                                    sellingPrice: 1
                                }
                            }
                        ],
                        as: "orders.products"
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        fullName: { $first: "$fullName" },
                        email: { $first: "$email" },
                        mobileNo: { $first: "$mobileNo" },
                        address: { $first: "$address" },
                        addedDate: { $first: "$addedDate" },
                        numberOfOrders: { $sum: { $cond: [{ $ifNull: ["$orders._id", false] }, 1, 0] } }
                    }
                }
            ];

            const [fetchQuery, totalDocuments] = await Promise.all([
                ClientProfile.aggregate(aggregatePipeline),
                ClientProfile.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage)
            return { data: fetchQuery, totalPage };

        } catch (e) {
            throw e;
        }
    }


    async getCustomerProfileWithOrdersDetails(req) {
        try {
            const filter = {
                isActive: true,
                _id: new mongoose.Types.ObjectId(req.clientId)
            }
            // const aggregatePipeline = [
            //     {
            //         $match: filter
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_orders",
            //             localField: "_id",
            //             foreignField: "clientId",
            //             as: "orders"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$orders",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_order_products",
            //             let: { orderId: "$orders._id" },
            //             pipeline: [
            //                 {
            //                     $match: {
            //                         $expr: { $eq: ["$orderId", "$$orderId"] }
            //                     }
            //                 },
            //                 {
            //                     $project: {
            //                         _id: 1,
            //                         productName: 1,
            //                         sellingPrice: 1
            //                     }
            //                 }
            //             ],
            //             as: "orders.products"
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_quotations",
            //             localField: "_id",
            //             foreignField: "clientId",
            //             as: "quotations"
            //         }
            //     },
            //     {
            //         $addFields: {
            //             totalApprovedQuotations: {
            //                 $size: {
            //                     $filter: {
            //                         input: "$quotations",
            //                         as: "quotation",
            //                         cond: { $eq: ["$$quotation.status", "APPROVED"] }
            //                     }
            //                 }
            //             },
            //             totalCancelledQuotations: {
            //                 $size: {
            //                     $filter: {
            //                         input: "$quotations",
            //                         as: "quotation",
            //                         cond: { $eq: ["$$quotation.status", "CANCELLED"] }
            //                     }
            //                 }
            //             }
            //         }
            //     },
            //     {
            //         $group: {
            //             _id: "$_id",
            //             totalOrders: {
            //                 $sum: {
            //                     $cond: [{ $ifNull: ["$orders._id", false] }, 1, 0]
            //                 }
            //             },
            //             totalDeliveredOrders: {
            //                 $sum: {
            //                     $cond: [{ $eq: ["$orders.status", "DELIVERED"] }, 1, 0]
            //                 }
            //             },
            //             totalCancelOrders: {
            //                 $sum: {
            //                     $cond: [{ $eq: ["$orders.status", "CANCELLED"] }, 1, 0]
            //                 }
            //             },
            //             totalApprovedQuotations: { $first: "$totalApprovedQuotations" },
            //             totalCancelledQuotations: { $first: "$totalCancelledQuotations" }
            //         }
            //     }
            // ]


            // const aggregatePipeline = [
            //     {
            //         $match: filter
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_orders",
            //             let: { clientId: "$_id" },
            //             pipeline: [
            //                 {
            //                     $match: {
            //                         $expr: {
            //                             $and: [
            //                                 { $eq: ["$clientId", "$$clientId"] },
            //                                 {
            //                                     $or: [
            //                                         { $eq: ["$returnAndRefund.isReturned", false] },
            //                                         { $not: ["$returnAndRefund.isReturned"] }
            //                                     ]
            //                                 },
            //                                 {
            //                                     $or: [
            //                                         { $eq: ["$exchangeInfo.isExchanged", false] },
            //                                         { $not: ["$exchangeInfo.isExchanged"] }
            //                                     ]
            //                                 }
            //                             ]
            //                         }
            //                     }
            //                 },
            //                 {
            //                     $lookup: {
            //                         from: "crm_order_products",
            //                         let: { orderId: "$_id" },
            //                         pipeline: [
            //                             {
            //                                 $match: {
            //                                     $expr: { $eq: ["$orderId", "$$orderId"] }
            //                                 }
            //                             },
            //                             {
            //                                 $project: {
            //                                     _id: 1,
            //                                     productName: 1,
            //                                     quantity: 1,
            //                                     mrpPrice: 1,
            //                                     sellingPrice: 1,
            //                                     productTax: 1,
            //                                 }
            //                             }
            //                         ],
            //                         as: "products"
            //                     }
            //                 },
            //                 {
            //                     $project: {
            //                         products: 1,
            //                         globalGst: 1,
            //                         totalAmount: 1,
            //                     }
            //                 }
            //             ],
            //             as: "orders"
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "crm_quotations",
            //             let: { clientId: "$_id" },
            //             pipeline: [
            //                 {
            //                     $match: {
            //                         $expr: {
            //                             $and: [
            //                                 { $eq: ["$clientId", "$$clientId"] },
            //                                 { $eq: ["$status", "APPROVED"] }
            //                             ]
            //                         }
            //                     }
            //                 }
            //             ],
            //             as: "approvedQuotations"
            //         }
            //     },
            //     {
            //         $addFields: {
            //             totalOrders: { $size: "$orders" },
            //             totalDeliveredOrders: {
            //                 $size: {
            //                     $filter: {
            //                         input: "$orders",
            //                         as: "order",
            //                         cond: { $eq: ["$$order.status", "DELIVERED"] }
            //                     }
            //                 }
            //             },
            //             totalCancelOrders: {
            //                 $size: {
            //                     $filter: {
            //                         input: "$orders",
            //                         as: "order",
            //                         cond: { $eq: ["$$order.status", "CANCELLED"] }
            //                     }
            //                 }
            //             },
            //             totalApprovedQuotations: { $size: "$approvedQuotations" }
            //         }
            //     },
            //     {
            //         $project: {

            //             fullName: 1,
            //             address: 1,
            //             email: 1,

            //             orders: 1,

            //             totalOrders: 1,
            //             totalDeliveredOrders: 1,
            //             totalCancelOrders: 1,
            //             totalApprovedQuotations: 1

            //         }
            //     }
            // ];




            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "_id",
                        foreignField: "clientId",
                        as: "orders"
                    }
                },
                {
                    $lookup: {
                        from: "crm_quotations",
                        let: { clientId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$clientId", "$$clientId"] },
                                            { $eq: ["$status", "APPROVED"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "approvedQuotations"
                    }
                },
                {
                    $lookup: {
                        from: "crm_order_products",
                        let: { orderIds: "$orders._id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $in: ["$orderId", "$$orderIds"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: "$orderId",
                                    productCount: { $sum: 1 }
                                }
                            }
                        ],
                        as: "orderProductCounts"
                    }
                },
                {
                    $addFields: {
                        orderDetails: {
                            $map: {
                                input: "$orders",
                                as: "order",
                                in: {
                                    totalAmount: "$$order.totalAmount",
                                    status: "$$order.status",
                                    orderDate: "$$order.addedDate",
                                    deliveredDate: "$$order.modifiedDate",
                                    _id: "$$order._id",
                                    productCount: {
                                        $let: {
                                            vars: {
                                                matchedCount: {
                                                    $arrayElemAt: [
                                                        {
                                                            $filter: {
                                                                input: "$orderProductCounts",
                                                                as: "opc",
                                                                cond: { $eq: ["$$opc._id", "$$order._id"] }
                                                            }
                                                        },
                                                        0
                                                    ]
                                                }
                                            },
                                            in: { $ifNull: ["$$matchedCount.productCount", 0] }
                                        }
                                    }
                                }
                            }
                        },
                        summary: {
                            totalOrders: { $size: "$orders" },
                            totalCancelledOrders: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "order",
                                        cond: { $eq: ["$$order.status", "CANCELLED"] }
                                    }
                                }
                            },
                            totalDeliveredOrders: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "order",
                                        cond: { $eq: ["$$order.status", "DELIVERED"] }
                                    }
                                }
                            },
                            totalApprovedQuotations: { $size: "$approvedQuotations" }
                        }
                    }
                },
                {
                    $project: {
                        fullName: 1,
                        email: 1,
                        address: 1,
                        orderDetails: 1,
                        clientGstNo: 1,
                        summary: 1
                    }
                }
            ];


            const fetchQuery = await ClientProfile.aggregate(aggregatePipeline)
            return fetchQuery.length > 0 ? fetchQuery[0] : null;

        } catch (e) {
            throw e;
        }
    }


    async orderCancel(req, resp) {
        const session = await mongoose.startSession();
        try {
            await session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            const filter = { _id: req.orderId };
            const update = {
                status: orderStatus.cancelled,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };

            const updateQuery = await Order.findByIdAndUpdate(filter, update, options).session(session);
            if (!updateQuery?._id) {
                throw Error("Order Cancel Not Updated");
            }

            const warehouseId = updateQuery.warehouseId;
            const filterOrderProduct = { orderId: updateQuery._id };
            const getOrderProduct = await OrderProduct.find(filterOrderProduct).lean().session(session);

            const productQuantities = {};
            let totalQuantity = 0;

            getOrderProduct.forEach(item => {
                const productId = item.productId.toString(); // Convert ObjectId to string for object key
                productQuantities[productId] = (productQuantities[productId] || 0) + item.quantity;
                totalQuantity += item.quantity;
            });

            for (const item of getOrderProduct) {
                await Inventory.findOneAndUpdate(
                    { wareHouseId: warehouseId },
                    {
                        $inc: { totalStock: item.quantity },
                        modifiedDate: new Date(),
                        modifiedBy: loginDetails.loginId
                    },
                    { new: true, session }
                );
            }
            await session.commitTransaction();
            return updateQuery;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            session.endSession();
        }
    }


    // async partialOrderCancel(req) {
    //     const session = await mongoose.startSession();
    //     try {
    //         await session.startTransaction();
    //         const loginDetails = httpContext.get('loginDetails');
    //         const { cancelProducts, orderId } = req;
    //         const order = await Order.findById(orderId).session(session);

    //         if (!order) {
    //             throw new Error("Order not found!");
    //         }

    //         const warehouseId = order.warehouseId;

    //         for (const cancelItem of cancelProducts) {
    //             const { productId, quantity } = cancelItem;
    //             const orderProduct = await OrderProduct.findOne({ orderId, productId }).session(session);
    //             if (!orderProduct) {
    //                 throw new Error(`Product ${productId} not found in order`)
    //             }

    //             if (quantity > orderProduct.quantity) {
    //                 throw new Error(`Cannot cancel more than ordered quantity for product ${productId}`)
    //             }

    //             if (quantity === orderProduct.quantity) {
    //                 await OrderProduct.deleteOne({ orderId, productId: orderProduct.productId }).session(session);
    //             } else {
    //                 await OrderProduct.updateOne({ _id: orderProduct._id },
    //                     {
    //                         $inc: { quantity: -quantity },
    //                         modifiedDate: new Date(),
    //                         modifiedBy: loginDetails.loginId
    //                     }).session(session);
    //             }
    //             await Inventory.findByIdAndUpdate(warehouseId,
    //                 {
    //                     $inc: { totalStock: quantity },
    //                     modifiedDate: new Date(),
    //                     modifiedBy: loginDetails.loginId
    //                 },
    //                 { session },
    //                 { new: true }
    //             )
    //         }
    //         const remainingProduct = await OrderProduct.find({ orderId }).session(session);
    //         if (remainingProduct.length === 0) {
    //             order.status = orderStatus.cancelled;
    //         } else {
    //             order.status = orderStatus.partiallyCancelled;
    //         }
    //         order.modifiedDate = new Date();
    //         order.modifiedBy = loginDetails.loginId;
    //         await order.save({ session });
    //         await session.commitTransaction();
    //         return { success: true, message: "Partial order cancellation done", updatedOrder: order };
    //     } catch (e) {
    //         throw e;
    //     }
    // }


    async partialOrderCancel(req) {
        const session = await mongoose.startSession();
        try {
            await session.startTransaction();
            const loginDetails = httpContext.get('loginDetails');
            const { quantity } = req;
            const filter = {
                _id: req.orderId
            }

            const order = await Order.findById(filter).session(session);
            if (!order) throw new Error("Order not found!");

            const warehouseId = order.warehouseId;

            const orderProduct = await OrderProduct.findOne({ orderId: req.orderId, productId: req.productId }).session(session);
            if (!orderProduct) {
                throw new Error(`Product ${req.productId} not found in order`);
            }

            if (quantity > orderProduct.quantity) {
                throw new Error(`Cannot cancel more than ordered quantity for product ${req.productId}`);
            }


            // Calculate cancelled product amount
            const cancelledProductAmount = orderProduct.sellingPrice * quantity;

            if (quantity === orderProduct.quantity) {
                await OrderProduct.deleteOne({ orderId: req.orderId, productId: req.productId }).session(session);
            } else {
                await OrderProduct.updateOne(
                    { _id: orderProduct._id },
                    {
                        $inc: { quantity: -quantity },
                        modifiedDate: new Date(),
                        modifiedBy: loginDetails.loginId
                    }
                ).session(session);
            }

            // Update inventory stock
            await Inventory.findByIdAndUpdate(
                warehouseId,
                {
                    $inc: { totalStock: quantity },
                    modifiedDate: new Date(),
                    modifiedBy: loginDetails.loginId
                },
                { session, new: true }
            );

            // Get remaining products in the order
            const remainingProducts = await OrderProduct.find({ orderId: req.orderId }).session(session);

            // Calculate new subtotal
            let subtotal = 0;
            for (const product of remainingProducts) {
                subtotal += product.sellingPrice * product.quantity;
            }
            console.log(cancelledProductAmount, "cancelledProductAmount");

            // Assuming you have tax percentage in order (example: 10%)
            const taxRate = orderProduct.productTax || order.globalGst || 0;
            const cancelledGstAmount = (cancelledProductAmount * taxRate) / 100;
            console.log(cancelledGstAmount, "cancelledGstAmount");
            const totalCancelledAmount = cancelledProductAmount + cancelledGstAmount;

            const taxAmount = (subtotal * taxRate) / 100;
            const totalAmount = subtotal + taxAmount;
            console.log(totalCancelledAmount, "totalCancelledAmount");
            // Update order status and amounts
            order.status = remainingProducts.length === 0 ? orderStatus.cancelled : orderStatus.partiallyCancelled;
            order.subtotal = subtotal;
            order.taxAmount = taxAmount;
            order.totalAmount = totalAmount;
            order.modifiedDate = new Date();
            order.modifiedBy = loginDetails.loginId;

            // Update refund amount in DB
            order.returnAndRefund = {
                ...order.returnAndRefund,
                refundAmount: (order.returnAndRefund?.refundAmount || 0) + totalCancelledAmount
            };

            await order.save({ session });

            await session.commitTransaction();
            return { success: true, message: "Product cancelled successfully", updatedOrder: order };
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            session.endSession();
        }
    }




    async allCancelOrderList(req) {
        try {
            const filter = {
                clientId: new mongoose.Types.ObjectId(req.clientId),
                status: orderStatus.cancelled
            }

            const aggregatePipeline = [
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
                    $unwind: {
                        path: "$clientProfile",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_order_products",
                        localField: "_id",
                        foreignField: "orderId",
                        as: "orderProducts"
                    }
                },
                {
                    $unwind: {
                        path: "$orderProducts",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "orderProducts.productId",
                        foreignField: "productId",
                        as: "productDetails"
                    }
                },
                {
                    $unwind: {
                        path: "$productDetails",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        status: { $first: "$status" },
                        clientProfile: { $first: "$clientProfile" },
                        cancelProducts: {
                            $push: {
                                productName: "$orderProducts.productName",
                                quantity: "$orderProducts.quantity",
                                mrpPrice: "$orderProducts.mrpPrice",
                                sellingPrice: "$orderProducts.sellingPrice",
                                productDetails: "$productDetails"
                            }
                        }
                    }
                },
                {
                    $project: {
                        status: 1,
                        cancelProducts: 1,
                        clientProfile: {
                            fullName: "$clientProfile.fullName",
                            address: "$clientProfile.address",
                            email: "$clientProfile.email",
                            mobileNo: "$clientProfile.mobileNo"
                        }
                    }
                }
            ]


            const getAllCancelOrderQuery = await Order.aggregate(aggregatePipeline);
            return getAllCancelOrderQuery;
        } catch (e) {
            throw (e)
        }
    }


    async returnAndRefund(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const filter = { _id: req.orderId };

            const [fetchOrderDetails, orderProducts] = await Promise.all([
                Order.findById(filter._id),
                OrderProduct.find({ orderId: req.orderId }),
            ]);

            for (const product of orderProducts) {
                const updatedInventory = {
                    $inc: { totalStock: product.quantity },
                    modifiedDate: new Date(),
                    modifiedBy: loginDetails.loginId
                };
                await Inventory.updateOne({ wareHouseId: fetchOrderDetails.warehouseId }, updatedInventory, { new: true });
            }

            if (!fetchOrderDetails) {
                throw new Error("Order not found");
            }

            //  Only allow return if delivered
            if (fetchOrderDetails.status !== orderStatus.delivered) {
                throw new Error("Only delivered orders can be returned.");
            }

            // Already returned check
            if (fetchOrderDetails.returnAndRefund?.isReturned) {
                throw new Error("This order has already been returned.");
            }

            const updatedOrder = {
                status: orderStatus.returned,
                modifiedBy: loginDetails.loginId,
                approvedBy: loginDetails.loginId,
                modifiedDate: new Date(),
                returnAndRefund: {
                    isReturned: true,
                    returnReason: req.returnReason,
                    refundAmount: fetchOrderDetails.totalAmount,
                    refundStatus: refundStatus.pending,
                    returnDate: new Date()
                }
            };
            const options = { new: true };
            const updatedQuery = await Order.findByIdAndUpdate(filter, updatedOrder, options);
            return updatedQuery;
        } catch (e) {
            throw e;
        }
    }


    async approveRefund(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const allowedStatuses = ['APPROVED', 'REJECTED', 'REFUNDED'];

            if (!allowedStatuses.includes(req.refundStatus)) {
                throw new Error("Invalid refund status");
            }

            const filter = {
                _id: req.orderId,
            };

            const fetchOrderDetails = await Order.findById(req.orderId);

            if (!fetchOrderDetails) {
                throw new Error("Order not found");
            }

            // if (!fetchOrderDetails.returnAndRefund || !fetchOrderDetails.returnAndRefund.isReturned) {
            //     throw new Error("No return request found for this order");
            // }

            const updateApprovedRefund = {
                'returnAndRefund.refundStatus': req.refundStatus,
                'returnAndRefund.approvedBy': loginDetails?._id,
                'returnAndRefund.refundDate': new Date(),
            };

            const options = { new: true };
            const updatedApprovedRefundQuery = await Order.findByIdAndUpdate(filter, updateApprovedRefund, options);
            return updatedApprovedRefundQuery;
        } catch (e) {
            throw e;
        }
    }


    async exchangeProduct(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const loginId = loginDetails.loginId;
            const currentDate = new Date();

            // Fetch order and validate
            const order = await Order.findById(req.orderId);
            if (!order) throw new Error("Order not found");
            if (order.status !== orderStatus.delivered) {
                throw new Error("Only delivered orders can be exchanged");
            }
            if (order.exchangeInfo?.isExchanged) {
                throw new Error("Order has already been exchanged");
            }

            // Fetch product in the order
            const originalProduct = await OrderProduct.findOne({
                orderId: req.orderId,
                _id: req.productId
            });

            if (!originalProduct) throw new Error("OrderProduct not found");
            if (originalProduct.exchangeInfo?.isExchanged) {
                throw new Error("This product has been already  exchanged");
            }

            // Return the original product (update inventory)
            await Inventory.updateOne(
                { wareHouseId: order.warehouseId, productId: originalProduct.productId },
                {
                    $inc: { totalStock: originalProduct.quantity },
                    modifiedBy: loginId,
                    modifiedDate: currentDate
                }
            );

            // Decrease stock of new product
            await Inventory.updateOne(
                { productId: req.newProductId, wareHouseId: order.warehouseId },
                {
                    $inc: { totalStock: -req.quantity },
                    modifiedBy: loginId,
                    modifiedDate: currentDate
                }
            );

            // Fetch new product details
            const newProduct = await Product.findById(req.newProductId);
            if (!newProduct) throw new Error("New product not found");

            // Add new exchanged product to OrderProduct
            const exchangedProduct = new OrderProduct({
                orderId: req.orderId,
                productId: req.newProductId,
                productName: newProduct.productName,
                productImages: newProduct.productImages || [],
                brandId: newProduct.brandId,
                categoryId: newProduct.categoryId,
                subCategoryId: newProduct.subCategoryId || null,
                mrpPrice: newProduct.mrpPrice,
                sellingPrice: newProduct.sellingPrice,
                quantity: req.quantity,
                addedBy: loginId,
                modifiedBy: loginId,
                addedDate: currentDate,
                modifiedDate: currentDate
            });

            // Update order exchange info
            await Order.findByIdAndUpdate(req.orderId, {
                exchangeInfo: {
                    isExchanged: true,
                    exchangeReason: req.exchangeReason,
                    exchangedProductId: req.newProductId,
                    exchangeDate: currentDate,
                    exchangeApprovedBy: loginId
                },
                modifiedBy: loginId,
                modifiedDate: currentDate
            });

            // Update original product's exchange info
            await OrderProduct.findByIdAndUpdate(req.productId, {
                exchangeInfo: { exchangedProductId: req.newProductId },
                modifiedBy: loginId,
                modifiedDate: currentDate
            });

            await exchangedProduct.save();

            return {
                originalOrderProduct: originalProduct,
                newOrderProduct: exchangedProduct
            };

        } catch (e) {
            throw e;
        }
    }


    async generateOrderFromQuotation(req, resp) {
        const session = await mongoose.startSession();
        await session.startTransaction();
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.quotationId,
                status: "APPROVED"
            };

            await Quotation.findByIdAndUpdate(filter, { isInvoice: true }, { new: true });
            const quotation = await Quotation.findOne(filter).session(session);
            console.log(quotation, "Quotation");
            if (!quotation) {
                throw new BadRequestError("Quotation is not approved. Cannot create order.");
            }


            const existingOrder = await Order.findOne({ quotationId: quotation._id }).session(session);
            if (existingOrder) {
                throw new BadRequestError("Order already generated for this quotation.");
            }

            // Step 2: Get quotation products
            const quotationProducts = await QuotationProduct.find({ quotationId: quotation._id }).session(session);
            if (!quotationProducts.length) {
                throw new BadRequestError("No products found in quotation.");
            }


            // Step 3: Create the Order
            const order = await Order.create([{
                quotationId: quotation._id,
                clientId: quotation.clientId,
                totalAmount: quotation.totalAmount,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
                isOrderSend: true,
                warehouseId: quotation.warehouseId,
                status: orderStatus.pending,
                globalGst: quotation.globalGst || 0
            }], { session });

            const createdOrder = order[0];

            // Step 4: Get product details
            const productIds = quotationProducts.map(p => p.productId);
            const products = await Product.find({ _id: { $in: productIds } }).session(session);

            const productMap = {};
            products.forEach(prod => {
                productMap[prod._id.toString()] = prod;
            });

            // Step 5: Prepare order products
            const orderProducts = quotationProducts.map(p => {
                const productDetails = productMap[p.productId.toString()];
                if (!productDetails) {
                    throw new Error(`Product not found for productId: ${p.productId}`);
                }
                return {
                    orderId: createdOrder._id,
                    productId: p.productId,
                    productName: productDetails.productName,
                    productImages: productDetails.productImages,
                    categoryId: productDetails.categoryId,
                    subCategoryId: productDetails.subCategoryId,
                    brandId: productDetails.brandId,
                    quantity: p.quantity,
                    mrpPrice: p.mrpPrice,
                    sellingPrice: p.sellingPrice,
                    productTax: p.productTax,
                    addedBy: loginDetails.loginId,
                    modifiedBy: loginDetails.loginId
                };
            });

            // Step 6: Insert order products
            await OrderProduct.insertMany(orderProducts, { session });
            await session.commitTransaction();
            return { orderId: createdOrder._id };
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }



    async clientOrderSummary(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.clientId),
                isActive: true
            }

            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_orders",
                        localField: "_id",
                        foreignField: "clientId",
                        as: "orders"
                    }
                },
                {
                    $lookup: {
                        from: "crm_quotations",
                        let: { clientId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$clientId", "$$clientId"] },
                                            { $eq: ["$status", "APPROVED"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "approvedQuotations"
                    }
                },
                {
                    $addFields: {
                        summary: {
                            totalOrders: { $size: "$orders" },
                            totalCancelledOrders: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "order",
                                        cond: { $eq: ["$$order.status", "CANCELLED"] }
                                    }
                                }
                            },
                            totalDeliveredOrders: {
                                $size: {
                                    $filter: {
                                        input: "$orders",
                                        as: "order",
                                        cond: { $eq: ["$$order.status", "DELIVERED"] }
                                    }
                                }
                            },
                            totalApprovedQuotations: { $size: "$approvedQuotations" }
                        }
                    }
                },
                {
                    $project: {
                        summary: 1,
                        _id: 0
                    }
                }
            ];

            const summaryQuery = await ClientProfile.aggregate(aggregatePipeline);
            return summaryQuery.length > 0 ? summaryQuery[0] : summaryQuery;

        } catch (e) {
            throw e;
        }
    }



    async orderReturn(req) {
        const session = await mongoose.startSession();
        try {
            await session.startTransaction();
            const loginDetails = httpContext.get('loginDetails');
            const { orderId, product: product } = req;
            const order = await Order.findById(orderId).session(session);

            if (!order) throw new BadRequestError("Order not found!");

            const warehouseId = order.warehouseId;
            let totalRefundAmount = 0;


            let returnedProductList = order.returnAndRefund?.returnedProducts || [];

            for (const item of product) {
                const { productId, quantity } = item;

                const orderProduct = await OrderProduct.findOne({ orderId, productId }).session(session);
                if (!orderProduct) throw new Error(`Product ${productId} not found in order`);

                if (quantity > orderProduct.quantity) {
                    throw new Error(`Cannot return more than ordered quantity for product ${productId}`);
                }

                const cancelledProductAmount = orderProduct.sellingPrice * quantity;
                const taxRate = orderProduct.productTax || order.globalGst || 0;
                const cancelledGstAmount = (cancelledProductAmount * taxRate) / 100;
                const totalCancelledAmount = cancelledProductAmount + cancelledGstAmount;

                totalRefundAmount += totalCancelledAmount;

                // Update OrderProduct quantity or delete
                if (quantity === orderProduct.quantity) {
                    await OrderProduct.deleteOne({ _id: orderProduct._id }).session(session);
                } else {
                    await OrderProduct.updateOne(
                        { _id: orderProduct._id },
                        {
                            $inc: { quantity: -quantity },
                            $set: {
                                modifiedDate: new Date(),
                                modifiedBy: loginDetails.loginId
                            }
                        }
                    ).session(session);
                }

                // Update inventory
                await Inventory.findByIdAndUpdate(
                    warehouseId,
                    {
                        $inc: { totalStock: quantity },
                        $set: {
                            modifiedDate: new Date(),
                            modifiedBy: loginDetails.loginId
                        }
                    },
                    { session }
                );

                // Push to returnedProductList
                returnedProductList.push({
                    productId,
                    quantity,
                    price: orderProduct.sellingPrice
                });
            }

            // Fetch remaining products again for calculation
            const remainingProducts = await OrderProduct.find({ orderId }).session(session);

            let subtotal = 0;
            for (const product of remainingProducts) {
                subtotal += product.sellingPrice * product.quantity;
            }

            const taxRate = remainingProducts.productTax || order.globalGst || 0;
            const taxAmount = (subtotal * taxRate) / 100;
            const totalAmount = subtotal + taxAmount;

            // Update order fields
            order.status = remainingProducts.length === 0 ? orderStatus.returned : orderStatus.returned;
            order.subtotal = subtotal;
            order.taxAmount = taxAmount;
            order.totalAmount = totalAmount;
            order.modifiedDate = new Date();
            order.modifiedBy = loginDetails.loginId;

            // Update returnAndRefund correctly
            order.returnAndRefund = {
                ...order.returnAndRefund,
                isReturned: true,
                refundAmount: (order.returnAndRefund?.refundAmount || 0) + totalRefundAmount,
                returnDate: new Date(),
                returnedProducts: returnedProductList
            };

            await order.save({ session });

            await session.commitTransaction();
            return { message: "Order returned successfully", updatedOrder: order };
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            session.endSession();
        }
    }



    async totalOrderStatusCount() {
        try {
            const statusFilter = ["SHIPPED", "CANCELLED", "DELIVERED"];
            const totalFilter = ["SHIPPED", "CANCELLED", "DELIVERED", "PENDING"];

            const [statusCounts, totalOrders] = await Promise.all([
                Order.aggregate([
                    {
                        $match: {
                            isActive: true,
                            status: { $in: statusFilter }
                        }
                    },
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            status: "$_id",
                            count: 1
                        }
                    }
                ]),
                Order.countDocuments({
                    isActive: true,
                    status: { $in: totalFilter }
                })
            ]);

            return { totalOrders, statusCounts };
        } catch (error) {
            throw error;
        }
    }


    async getLast10OrdersFIFO() {
        try {
            const orders = await Order.aggregate([
                {
                    $match: {
                        isActive: true,
                        // status:"DELIVERED"
                    }
                },
                {
                    $sort: {
                        _id: -1
                    }
                },
                {
                    $limit: 10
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
                        totalAmount: 1,
                        status: 1,
                        addedDate: 1,
                        clientName: "$clientResult.fullName",
                        address: "$clientResult.address"
                    }
                }
            ]);

            return { data: orders };;
        } catch (e) {
            throw e;
        }
    }



    async viewOrderSummary(req) {
        try {
            const filter = {
                isActive: true,
                _id: new mongoose.Types.ObjectId(req.orderId)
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
                        from: "crm_warehouses",
                        localField: "warehouseId",
                        foreignField: "_id",
                        as: "warehouseResult"
                    }
                },
                {
                    $unwind: {
                        path: "$warehouseResult",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // 🔍 Get Order Products
                {
                    $lookup: {
                        from: "crm_order_products",
                        localField: "_id",
                        foreignField: "orderId",
                        as: "orderProducts"
                    }
                },
                {
                    $unwind: {
                        path: "$orderProducts",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // 🔍 Get Product Details
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "orderProducts.productId",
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

                // 🔍 Get Unit Details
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
                        from: "crm_quotations",
                        localField: "quotationId",
                        foreignField: "_id",
                        as: "quotationResult"
                    }
                },
                {
                    $unwind: {
                        path: "$quotationResult",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // 🧾 Group and format
                {
                    $group: {
                        _id: "$_id",
                        invoiceId: { $first: "$invoiceId" },
                        status: { $first: "$status" },
                        date: { $first: "$addedDate" },
                        clientDetails: { $first: "$clientDetails" },
                        warehouseDetails: { $first: "$warehouseResult" },
                        totalAmount: { $first: "$totalAmount" },
                        globalGst: { $first: "$globalGst" },
                        transportCharge: { $first: "$quotationResult.transportCharge" },
                        products: {
                            $addToSet: {
                                productId: "$orderProducts.productId",
                                quantity: "$orderProducts.quantity",
                                mrpPrice: "$orderProducts.mrpPrice",
                                sellingPrice: "$orderProducts.sellingPrice",
                                totalPrice: "$orderProducts.totalPrice",
                                productTax: "$orderProducts.productTax",
                                productName: "$productData.productName",
                                productImage: "$productData.productImages",
                                description: "$productData.description",
                                unitId: "$productData.unitId",
                                unitName: "$unitDetails.unitName"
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
            //             from: "crm_warehouses",
            //             localField: "warehouseId",
            //             foreignField: "_id",
            //             as: "warehouseResult"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$warehouseResult",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },

            //     // 🔍 Get Order Products
            //     {
            //         $lookup: {
            //             from: "crm_order_products",
            //             localField: "_id",
            //             foreignField: "orderId",
            //             as: "orderProducts"
            //         }
            //     },
            //     {
            //         $unwind: {
            //             path: "$orderProducts",
            //             preserveNullAndEmptyArrays: true
            //         }
            //     },

            //     // 🔍 Get Product Details
            //     {
            //         $lookup: {
            //             from: "crm_products",
            //             localField: "orderProducts.productId",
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

            //     // 🔍 Get Unit Details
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

            //     // 🧾 Group and format
            //     {
            //         $group: {
            //             _id: "$_id",
            //             invoiceId: { $first: "$invoiceId" },
            //             status: { $first: "$status" },
            //             date: { $first: "$addedDate" },
            //             clientDetails: { $first: "$clientDetails" },
            //             warehouseDetails: { $first: "$warehouseResult" },
            //             totalAmount: { $first: "$totalAmount" },
            //             transportCharge: { $first: "$transportCharge" },
            //             globalGst: { $first: "$globalGst" },
            //             products: {
            //                 $addToSet: {
            //                     productId: "$orderProducts.productId",
            //                     quantity: "$orderProducts.quantity",
            //                     mrpPrice: "$orderProducts.mrpPrice",
            //                     sellingPrice: "$orderProducts.sellingPrice",
            //                     totalPrice: "$orderProducts.totalPrice",
            //                     productTax: "$orderProducts.productTax",
            //                     productName: "$productData.productName",
            //                     productImage: "$productData.productImages",
            //                     description: "$productData.description",
            //                     unitId: "$productData.unitId",
            //                     unitName: "$unitDetails.unitName"
            //                 }
            //             }
            //         }
            //     }
            // ];
            const fetchQuery = await Order.aggregate(aggregationPipeline);
            return fetchQuery.length > 0 ? fetchQuery[0] : fetchQuery;
        } catch (e) {
            throw e;
        }
    }

}

module.exports = OrderRepository