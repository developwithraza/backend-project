"use strict"
const OrderService = require("../services/order.service");
const OrderRepository = require("../repositories/order.repository");
const { response } = require("../utils/apiResponse");
const dateHelper = require("../utils/dateHelper")
const { IMAGE_SERVER } = require("../config/server.config");
const orderService = new OrderService(new OrderRepository());


module.exports.newOrder = async (req, resp, next) => {
    try {
        const newOrder = await orderService.insertNewOrder(req.body);
        const responseData = response(201, "Inserted Successfully", newOrder, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.orderList = async (req, resp, next) => {
    try {
        const orderList = await orderService.orderList(req.query);
        orderList.data = orderList.data.map((item) => {
            return {
                ...item,
                addedDate: dateHelper.getDateInSlash(item.addedDate)
            };
        });
        const responseData = response(200, "Order List", orderList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.particularOrder = async (req, resp, next) => {
    try {
        const particularOrder = await orderService.particularOrder(req.params);

        // const particularOrder = response.data; // assuming you got the response from DB or API

        if (particularOrder && particularOrder.productInfo) {
            particularOrder.productInfo = particularOrder.productInfo.map(item => {
                return {
                    ...item,
                    productImages: item.productImages?.length
                        ? item.productImages.map(img => `${process.env.IMAGE_SERVER}/${img.trim().replace(/\\/g, '/')}`)
                        : []
                };
            });
        }


        const responseData = response(200, "Particular Order", particularOrder, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.updateOrderStatus = async (req, resp, next) => {
    try {
        const updateOrderStatus = await orderService.updateOrderStatus(req.params, req.body);
        const responseData = response(201, "Status Updated Successfully", updateOrderStatus, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.orderCancel = async (req, resp, next) => {
    try {
        const orderCancel = await orderService.orderCancel(req.body);
        const responseData = response(201, "Order Cancelled", orderCancel, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.cancelOrder = async (req, resp, next) => {
    try {
        const cancelOrder = await orderService.cancelOrder(req.params, req.body);
        const responseData = response(201, "Cancel Order Successfully", cancelOrder, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getCustomerProfileWithOrders = async (req, resp, next) => {
    try {
        const getCustomerProfileWithOrders = await orderService.getCustomerProfileWithOrders(req.query);
        getCustomerProfileWithOrders.data = getCustomerProfileWithOrders.data.map((item) => {
            return {
                ...item,
                addedDate: dateHelper.getDateInSlash(item.addedDate)
            };
        });
        const responseData = response(200, "CustomerDetails", getCustomerProfileWithOrders, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.getCustomerProfileWithOrdersDetails = async (req, resp, next) => {
    try {
        const getCustomerProfileWithOrders = await orderService.getCustomerProfileWithOrdersDetails(req.query);

        getCustomerProfileWithOrders?.orderDetails.map(item => {
            item.orderDate = dateHelper.getDateInSlash(item.orderDate);
            item.deliveredDate = dateHelper.getDateInSlash(item.deliveredDate);
        });
        const responseData = response(200, "Customer With Order Details", getCustomerProfileWithOrders, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.allCancelOrderList = async (req, resp, next) => {
    try {
        const getCancelOrderQuery = await orderService.allCancelOrderList(req.query);
        const responseData = response(200, "Cancel Order", getCancelOrderQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.returnAndRefund = async (req, resp, next) => {
    try {
        const updatedQuery = await orderService.returnAndRefund(req.body);
        const responseData = response(201, "Return initiated", updatedQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.approveRefund = async (req, resp, next) => {
    try {
        const updatedApprovedQuery = await orderService.approveRefund(req.body);
        const responseData = response(201, "Approved refund initiated", updatedApprovedQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.exchangeProduct = async (req, resp, next) => {
    try {
        const updatedExchangeProduct = await orderService.exchangeProduct(req.body);
        const responseData = response(201, "Exchange product processed successfully", updatedExchangeProduct, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.partialOrderCancel = async (req, resp, next) => {
    try {
        const partialOrderCancelQuery = await orderService.partialOrderCancel(req.body);
        const responseData = response(201, "Partial Order Cancel Successfully", partialOrderCancelQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.generateOrderFromQuotation = async (req, resp, next) => {
    try {
        const generateOrderFromQuotationQuery = await orderService.generateOrderFromQuotation(req.body);
        const responseData = response(201, "Generate Order From Quotation", generateOrderFromQuotationQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



//Not Implimentend this
module.exports.clientOrderSummary = async (req, resp, next) => {
    try {
        const clientOrderSummaryQuery = await orderService.clientOrderSummary(req.query);
        const responseData = response(200, "Client Order Summary", clientOrderSummaryQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.orderReturn = async (req, resp, next) => {
    try {
        const orderReturnQuery = await orderService.orderReturn(req.body);
        const responseData = response(201, "Order Return Successfully", orderReturnQuery, req);
        resp.status(201).json(responseData)
    } catch (e) {
        next(e);
    }
}

module.exports.totalOrderStatusCount = async (req, resp, next) => {
    try {
        const totalOrderStatusCountQuery = await orderService.totalOrderStatusCount();
        const responseData = response(200, "Total Order Status Count", totalOrderStatusCountQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.getLast10OrdersFIFO = async (req, resp, next) => {
    try {
        const getLast10OrdersFIFOQuery = await orderService.getLast10OrdersFIFO();
        getLast10OrdersFIFOQuery.data = getLast10OrdersFIFOQuery.data.map((item) => ({
            ...item,
            addedDate: dateHelper.getDateInSlash(item.addedDate)
        }));
        const responseData = response(200, "Last 10 Orders", getLast10OrdersFIFOQuery, req);
        resp.status(200).json(responseData)
    } catch (e) {
        next(e);
    }
}


module.exports.viewOrderSummary = async (req, resp, next) => {
    try {
        const viewOrderSummaryQuery = await orderService.viewOrderSummary(req.query);
        console.log(viewOrderSummaryQuery, "viewOrderSummaryQuery");

        const gstRate = viewOrderSummaryQuery.globalGst || 0;

        let gstAmount = 0;
        let totalProductTax = 0;

        // ✅ Step 1: Process products
        const products = (viewOrderSummaryQuery.products || []).map(product => {
            const updatedImages = (product.productImage || []).map(imgPath => `${IMAGE_SERVER}/${imgPath}`);

            const totalPrice = product.totalPrice ?? (product.sellingPrice || 0) * (product.quantity || 0);

            let productTax = product.productTax || 0;

            if (gstRate > 0) {
                // ✅ Use GST on totalPrice
                const individualGst = (totalPrice * gstRate) / 100;
                gstAmount += individualGst;
                productTax = 0; // override product tax
            } else {
                // ✅ Use fixed ₹ product tax
                totalProductTax += productTax;
            }

            return {
                ...product,
                productImage: updatedImages,
                totalPrice,
                productTax
            };
        });

        viewOrderSummaryQuery.products = products;

        // ✅ Step 2: Subtotal
        const subtotal = products.reduce((sum, product) => sum + (product.totalPrice || 0), 0);

        // ✅ Step 3: Total Amount
        const transportCharge = viewOrderSummaryQuery.transportCharge || 0;

        const totalAmount = subtotal + gstAmount + totalProductTax + transportCharge;

        // ✅ Step 4: Attach to response
        viewOrderSummaryQuery.subtotal = Number(subtotal.toFixed(2));
        viewOrderSummaryQuery.gstAmount = Number(gstAmount.toFixed(2));
        viewOrderSummaryQuery.totalProductTax = Number(totalProductTax.toFixed(2));
        viewOrderSummaryQuery.totalAmount = viewOrderSummaryQuery.totalAmount;
        viewOrderSummaryQuery.transportCharge = transportCharge;
        viewOrderSummaryQuery.date = dateHelper.getDateInSlash(viewOrderSummaryQuery.date);

        const responseData = response(200, "Order Invoice Details", viewOrderSummaryQuery, req);
        resp.status(200).json(responseData);

    } catch (e) {
        next(e);
    }
};


