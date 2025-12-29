const BadRequestError = require("../errors/badRequest.error");
const NotFoundError = require("../errors/notFound.error");
const { orderStatus } = require("../utils/constants");

class OrderService {

    constructor(orderRepository) {
        this.orderRepository = orderRepository
    }

    async insertNewOrder(req) {
        try {
            const productIds = req.productInfo.map(item => item.productId);
            const getAllProductName = await this.orderRepository.getOrderAllProductName(productIds);
            const productInfo = req.productInfo.map(item1 => {
                const matchedProduct = getAllProductName.find(item2 => item1.productId === item2._id.toString());
                return {
                    ...item1,
                    categoryId: matchedProduct ? matchedProduct.categoryId : null,
                    subCategoryId: matchedProduct ? matchedProduct.subCategoryId : null,
                    brandId: matchedProduct ? matchedProduct.brandId : null,
                    productName: matchedProduct ? matchedProduct.productName : "",
                    productTax: matchedProduct ? matchedProduct.productTax : null,
                }
            });
            req.productInfo = productInfo;
            const insertNewOrder = await this.orderRepository.newOrder(req);
            return { _id: insertNewOrder._id };
        } catch (e) {
            throw e;
        }
    }

    async orderList(query) {
        try {
            const getOrderList = await this.orderRepository.orderList(query);
            return getOrderList;
        } catch (e) {
            throw e;
        }
    }

    async particularOrder(params) {
        try {
            const getParticularOrder = await this.orderRepository.particularOrder(params.orderId);
            if (!getParticularOrder) {
                throw new NotFoundError("Order Not Found", { orderId: params.orderId });
            }
            return getParticularOrder;
        } catch (e) {
            throw e;
        }
    }

    async updateOrderStatus(params, body) {
        try {
            const getOrderStatus = await this.orderRepository.getOrderStatus(params.orderId);

            if (getOrderStatus.status === orderStatus.cancelled) {
                throw new BadRequestError(`Order is already cancelled`, { orderId: params.orderId });
            }

            if (getOrderStatus.status === orderStatus.delivered) {
                throw new BadRequestError(`Order is already delivered, status change not allowed`, { orderId: params.orderId });
            }

            if (getOrderStatus.status === orderStatus.pending && body.status !== orderStatus.packed) {
                throw new BadRequestError(`${body.status} Status Not Allowed`, { orderId: params.orderId });
            } else if (getOrderStatus.status === orderStatus.packed && body.status !== orderStatus.shipped) {
                throw new BadRequestError(`${body.status} Status Not Allowed`, { orderId: params.orderId });
            } else if (getOrderStatus.status === orderStatus.shipped && body.status !== orderStatus.delivered) {
                throw new BadRequestError(`${body.status} Status Not Allowed`, { orderId: params.orderId });
            }

            let orderProductQuantity = body.status === orderStatus.shipped ? await this.orderRepository.getOrderProductQuantity(params.orderId) : Promise.resolve([]);

            if (body.status === orderStatus.shipped) {
                await Promise.all(orderProductQuantity.map(item => this.orderRepository.reduceProductQuantity(item.productId, item.quantity)))
            }

            const updateOrderStatus = await this.orderRepository.updateOrderStatus(params.orderId, body.status, orderProductQuantity);
            return { _id: updateOrderStatus._id };
        } catch (e) {
            throw e;
        }
    }

    // async updateOrderStatus(params, body) {
    //     try {
    //         const getOrderStatus = await this.orderRepository.getOrderStatus(params.orderId);

    //         // Check if already cancelled
    //         if (getOrderStatus.status === orderStatus.cancelled) {
    //             throw new BadRequestError(`Order is already cancelled`, { orderId: params.orderId });
    //         }

    //         // PENDING → PACKED
    //         if (getOrderStatus.status === orderStatus.pending && body.status !== orderStatus.packed) {
    //             throw new BadRequestError(`${body.status} status not allowed`, { orderId: params.orderId });
    //         }

    //         // PACKED → SHIPPED
    //         else if (getOrderStatus.status === orderStatus.packed && body.status !== orderStatus.shipped) {
    //             throw new BadRequestError(`${body.status} status not allowed`, { orderId: params.orderId });
    //         }

    //         // SHIPPED → DELIVERED
    //         else if (getOrderStatus.status === orderStatus.shipped && body.status !== orderStatus.delivered) {
    //             throw new BadRequestError(`${body.status} status not allowed`, { orderId: params.orderId });
    //         }

    //         // SHIPPED → reduce inventory quantity
    //         let orderProductQuantity = body.status === orderStatus.shipped
    //             ? await this.orderRepository.getOrderProductQuantity(params.orderId)
    //             : [];

    //         if (body.status === orderStatus.shipped) {
    //             await Promise.all(orderProductQuantity.map(item =>
    //                 this.orderRepository.reduceProductQuantity(item.productId, item.quantity)
    //             ));
    //         }

    //         const updateOrderStatus = await this.orderRepository.updateOrderStatus(
    //             params.orderId,
    //             body.status,
    //             orderProductQuantity
    //         );

    //         return { _id: updateOrderStatus._id };
    //     } catch (e) {
    //         throw e;
    //     }
    // }


    async orderCancel(req, resp) {
        try {
            const getOrderStatus = await this.orderRepository.getOrderStatus(req.orderId);
            if (!getOrderStatus) {
                throw new NotFoundError(`Order not found`, { orderId: req.orderId });
            }
            if (getOrderStatus.status === orderStatus.delivered) {
                throw new BadRequestError("Delivered Order Not Cancel", { orderId: req.orderId });
            }
            const cancelOrder = await this.orderRepository.orderCancel(req);
            return { _id: cancelOrder._id };
        } catch (e) {
            throw e;
        }
    }


    // async cancelOrder(params, body) {
    //     try {
    //         const getOrder = await this.orderRepository.getOrder(params.orderId);

    //         if (!getOrder) {
    //             throw new NotFoundError(`Order not found`, { orderId: params.orderId });
    //         }

    //         if (getOrder.status === orderStatus.delivered) {
    //             throw new BadRequestError(`Delivered orders cannot be canceled`, { orderId: params.orderId });
    //         }

    //         // let canceledItems = body.items || []; // Array of { productId, quantity }
    //         let canceledItems = Array.isArray(body) ? body : [body];
    //         let isFullCancel = canceledItems.length === getOrder.items.length;


    //         if (isFullCancel) {
    //             // Full Order Cancellation
    //             await this.orderRepository.updateOrder(params.orderId, orderStatus.cancelled);
    //             await this.orderRepository.refundOrder(params.orderId, getOrder.totalAmount);
    //         } else {
    //             // Partial Order Cancellation
    //             let updatedItems = getOrder.items.filter(
    //                 (item) => !canceledItems.find((c) => c.productId === item.productId)
    //             );

    //             if (updatedItems.length === 0) {
    //                 await this.orderRepository.updateOrder(params.orderId, orderStatus.cancelled);
    //             } else {
    //                 await this.orderRepository.updateOrderItems(params.orderId, updatedItems);
    //             }
    //             let refundAmount = canceledItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    //             await this.orderRepository.refundPartial(params.orderId, refundAmount);
    //         }
    //         // Update inventory (restock canceled items)
    //         await Promise.all(canceledItems.map(item =>
    //             this.orderRepository.increaseProductQuantity(item.productId, item.quantity)
    //         ));
    //         return { message: "Order cancellation processed successfully" };
    //     } catch (e) {
    //         throw e;
    //     }
    // }



    async cancelOrder(params, body) {
        try {
            const getOrder = await this.orderRepository.getOrder(params.orderId);

            if (!getOrder) {
                throw new NotFoundError(`Order not found`, { orderId: params.orderId });
            }

            if (getOrder.status === orderStatus.delivered) {
                throw new BadRequestError(`Delivered orders cannot be canceled`, { orderId: params.orderId });
            }

            let canceledItems = Array.isArray(body) ? body : [body]; // Ensure array format
            let isFullCancel = canceledItems.length === getOrder.items.length;

            if (isFullCancel) {
                // Full Order Cancellation
                await this.orderRepository.updateOrder(params.orderId, orderStatus.cancelled);
                await this.orderRepository.refundOrder(params.orderId, getOrder.totalAmount);
            } else {
                // Partial Order Cancellation
                let updatedItems = getOrder.items.filter(
                    (item) => !canceledItems.find((c) => c.productId === item.productId)
                );

                if (updatedItems.length === 0) {
                    await this.orderRepository.updateOrder(params.orderId, orderStatus.cancelled);
                } else {
                    await this.orderRepository.updateOrderItems(params.orderId, updatedItems);
                }

                let refundAmount = canceledItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
                await this.orderRepository.refundPartial(params.orderId, refundAmount);
            }

            // Update inventory (restock canceled items)
            await Promise.all(canceledItems.map(item =>
                this.orderRepository.increaseProductQuantity(item.productId, item.quantity)
            ));

            return { message: "Order cancellation processed successfully" };
        } catch (e) {
            throw e;
        }
    }


    async getCustomerProfileWithOrders(params) {
        try {
            const getCustomerProfileWithOrders = await this.orderRepository.getCustomerProfileWithOrders(params);
            if (!getCustomerProfileWithOrders) {
                throw new NotFoundError("List Not Found");
            }
            return getCustomerProfileWithOrders;
        } catch (e) {
            throw e;
        }
    }

    async getCustomerProfileWithOrdersDetails(params) {
        try {
            const getCustomerProfileWithOrdersDetails = await this.orderRepository.getCustomerProfileWithOrdersDetails(params);
            if (!getCustomerProfileWithOrdersDetails) {
                throw new NotFoundError("Details Not Found", { clientId: params.clientId });
            }
            return getCustomerProfileWithOrdersDetails;
        } catch (e) {
            throw e;
        }
    }

    async allCancelOrderList(params) {
        try {
            const getCancelOrderQuery = await this.orderRepository.allCancelOrderList(params);
            if (!getCancelOrderQuery) {
                throw new NotFoundError("Cancel Order Not Found", { clientId: params.clientId });
            }
            return getCancelOrderQuery;
        } catch (e) {
            throw e;
        }
    }


    async returnAndRefund(body) {
        try {
            const updatedReturnAndRefundQuery = await this.orderRepository.returnAndRefund(body);
            if (!updatedReturnAndRefundQuery) {
                throw new NotFoundError("Details Not Found");
            }
            return { message: "Order return processed successfully" };
        } catch (e) {
            throw e;
        }
    }

    async approveRefund(body) {
        try {
            const updatedApprovedRefund = await this.orderRepository.approveRefund(body);
            if (!updatedApprovedRefund) {
                throw new NotFoundError("Details Not Found");
            }
            return { message: "Approved refund processed successfully" };
        } catch (e) {
            throw e;
        }
    }

    async exchangeProduct(body) {
        try {
            const updatedExchangeProduct = await this.orderRepository.exchangeProduct(body);
            if (!updatedExchangeProduct) {
                throw new NotFoundError("Details Not Found");
            }
            return { message: "Exchange product processed successfully" }
        } catch (e) {
            throw e;
        }
    }

    async partialOrderCancel(body) {
        try {
            const partialOrderCancel = await this.orderRepository.partialOrderCancel(body);
            if (!partialOrderCancel) {
                throw new NotFoundError("Details Not Found");
            }
            return { message: "Partial Order Cancel Successfully" };
        } catch (e) {
            throw e;
        }
    }


    async generateOrderFromQuotation(body) {
        try {
            const generateOrderFromQuotationQuery = await this.orderRepository.generateOrderFromQuotation(body);
            if (!generateOrderFromQuotationQuery) {
                throw new NotFoundError("Generate Order From Quotation Not Found");
            }
            return generateOrderFromQuotationQuery;
        } catch (e) {
            throw e;
        }
    }


    async clientOrderSummary(params) {
        try {
            const clientOrderSummaryQuery = await this.orderRepository.clientOrderSummary(params);
            if (!clientOrderSummaryQuery) {
                throw new NotFoundError("Cancel Order Not Found", { clientId: params.clientId });
            }
            return clientOrderSummaryQuery;
        } catch (e) {
            throw e;
        }
    }


    async orderReturn(req) {
        try {
            const orderReturn = await this.orderRepository.orderReturn(req);
            if (!orderReturn) {
                throw new NotFoundError("Details Not Found");
            }
            return { message: " Order Return Successfully" };
        } catch (e) {
            throw e;
        }
    }


    async totalOrderStatusCount() {
        try {
            const totalOrderStatusCountQuery = await this.orderRepository.totalOrderStatusCount();
            return totalOrderStatusCountQuery;
        } catch (e) {
            throw e;
        }
    }


    async getLast10OrdersFIFO() {
        try {
            const getLast10OrdersFIFOQuery = await this.orderRepository.getLast10OrdersFIFO();
            return getLast10OrdersFIFOQuery;
        } catch (e) {
            throw e;
        }
    }


    async viewOrderSummary(req) {
        try {
            const viewOrderSummaryQuery = await this.orderRepository.viewOrderSummary(req);
            return viewOrderSummaryQuery;
        } catch (e) {
            throw e;
        }
    }


}

module.exports = OrderService;