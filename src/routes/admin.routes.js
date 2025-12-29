"use strict"
const express = require("express");
const { adminProfile, role, category, subCategory, brand, product, batch, wareHouse, supplier, inventoryManage, lead, segment, customTag, clientLead, order, quotation, generalSetting, invoiceData, unit, reports } = require("../controllers");
const { adminProfileValidator, roleValidator, categoryValidator, subCategoryValidator, brandValidator, productValidator, batchValidator, wareHouseValidator, supplierValidator, inventoryManageValidator, leadValidator, segmentValidator, customTagValidator, clientLeadValidator, orderValidator, generalSettingValidator, quotationValidator, invoiceDataValidator, unitValidator} = require("../validators")
const adminAuthMiddleware = require("../middlewares/adminAuth.middleware");

const adminRouter = express.Router();

adminRouter.post("/registeration", adminProfileValidator.validateRegisteration, adminProfile.registeration);
adminRouter.post("/login", adminProfileValidator.validateLogin, adminProfile.login);
adminRouter.get('/profile', adminAuthMiddleware.verifyAdminToken, adminProfile.getProfile);
adminRouter.get('/admin-profile', adminAuthMiddleware.verifyAdminToken, adminProfile.listAdminProfile);
adminRouter.post('/remove-profile', adminAuthMiddleware.verifyAdminToken, adminProfile.deleteAdminProfile);


adminRouter.post("/logout",adminAuthMiddleware.verifyAdminToken, adminProfile.logout);

adminRouter.get("/login-reports", adminAuthMiddleware.verifyAdminToken, adminProfile.getMyMonthlySummary);

adminRouter.post("/role", adminAuthMiddleware.verifyAdminToken, roleValidator.validateNewRole, role.addNewRole);
adminRouter.put("/role-permission", adminAuthMiddleware.verifyAdminToken, roleValidator.validateUpdateRolePermission, role.updateRolePermission);
adminRouter.get("/role", adminAuthMiddleware.verifyAdminToken, role.getRoleList);
adminRouter.put("/user-status", adminAuthMiddleware.verifyAdminToken, adminProfile.adminRoleStatus);
adminRouter.put("/update-role", adminAuthMiddleware.verifyAdminToken, adminProfile.editListAdminProfile);
adminRouter.post("/role-permission", adminAuthMiddleware.verifyAdminToken, roleValidator.validateNewRolePermission, role.addNewRolePermission);
adminRouter.delete("/role-inactive", adminAuthMiddleware.verifyAdminToken, role.deleteRole);
adminRouter.get('/all-sales-team', adminAuthMiddleware.verifyAdminToken, role.listOfAllSalesTeam);

adminRouter.post("/category", adminAuthMiddleware.verifyAdminToken, categoryValidator.validateNewCategory, category.addNewCategory);
adminRouter.put("/category", adminAuthMiddleware.verifyAdminToken, categoryValidator.validateEditCategory, category.editCategory);
adminRouter.get("/category", adminAuthMiddleware.verifyAdminToken, category.categoryList);
adminRouter.get("/all-category", adminAuthMiddleware.verifyAdminToken, category.allCategoryList);
adminRouter.delete("/category/:categoryId", adminAuthMiddleware.verifyAdminToken, categoryValidator.validateDeleteCategory, category.deleteCategory);


adminRouter.post("/sub-category", adminAuthMiddleware.verifyAdminToken, subCategoryValidator.validateNewSubCategory, subCategory.addNewSubCategory);
adminRouter.get("/sub-category", adminAuthMiddleware.verifyAdminToken, subCategory.subCategoryList);
adminRouter.get("/all-sub-category", adminAuthMiddleware.verifyAdminToken, subCategory.allSubCategory);
adminRouter.delete("/sub-category/:subCategoryId", adminAuthMiddleware.verifyAdminToken, subCategoryValidator.validateDeleteSubCategory, subCategory.deleteSubCategory);
adminRouter.put('/sub-category', adminAuthMiddleware.verifyAdminToken, subCategoryValidator.validateEditSubCategory, subCategory.editSubCategory);

adminRouter.post("/brand", adminAuthMiddleware.verifyAdminToken, brandValidator.validateNewBrand, brand.addNewBrand);
adminRouter.put("/brand", adminAuthMiddleware.verifyAdminToken, brandValidator.validateEditBrand, brand.editBrand);
adminRouter.get("/brand", adminAuthMiddleware.verifyAdminToken, brand.brandList);
adminRouter.get("/all-brand", adminAuthMiddleware.verifyAdminToken, brand.allBrandList);
adminRouter.delete("/brand/:brandId", adminAuthMiddleware.verifyAdminToken, brandValidator.validateDeleteBrand, brand.deleteBrand);


adminRouter.post("/product", adminAuthMiddleware.verifyAdminToken, productValidator.validateNewProduct, product.addNewProduct);
adminRouter.put("/product", adminAuthMiddleware.verifyAdminToken, productValidator.validateEditProduct, product.editProduct);
adminRouter.put("/inactive-product", adminAuthMiddleware.verifyAdminToken, product.inActiveProduct);
adminRouter.get("/product", adminAuthMiddleware.verifyAdminToken, product.productList);
adminRouter.get("/all-product", adminAuthMiddleware.verifyAdminToken, product.allProductList);
adminRouter.get("/product-details", adminAuthMiddleware.verifyAdminToken, product.productDetails);
adminRouter.delete("/product-image", adminAuthMiddleware.verifyAdminToken, product.removeProductImage);



adminRouter.post("/batch", adminAuthMiddleware.verifyAdminToken, batchValidator.validateNewBatch, batch.addNewBatch);
adminRouter.get("/batch", adminAuthMiddleware.verifyAdminToken, batch.batchList);
adminRouter.put("/batch", adminAuthMiddleware.verifyAdminToken, batchValidator.validateEditBatch, batch.editBatch);
adminRouter.delete("/batch", adminAuthMiddleware.verifyAdminToken, batchValidator.validateRemoveBatch, batch.removeBatch);

adminRouter.post("/warehouse", adminAuthMiddleware.verifyAdminToken, wareHouseValidator.validateNewWareHouse, wareHouse.addNewWareHouse);
adminRouter.get("/all-warehouse", adminAuthMiddleware.verifyAdminToken, wareHouse.getAllWareHouse);
adminRouter.get("/warehouse", adminAuthMiddleware.verifyAdminToken, wareHouse.getWareHouseList);
adminRouter.put('/warehouse', adminAuthMiddleware.verifyAdminToken, wareHouseValidator.validateEditWareHouse, wareHouse.editWareHouse)
adminRouter.delete('/remove-warehouse', adminAuthMiddleware.verifyAdminToken, wareHouseValidator.validateDeleteWareHouse, wareHouse.removeWareHouse)


adminRouter.post("/supplier", adminAuthMiddleware.verifyAdminToken, supplierValidator.validateNewSupplier, supplier.addNewSupplier);
adminRouter.get("/supplier", adminAuthMiddleware.verifyAdminToken, supplier.getSupplierList);
adminRouter.put("/supplier", adminAuthMiddleware.verifyAdminToken, supplierValidator.validateEditSupplier, supplier.editSupplier);
adminRouter.delete("/remove-supplier", adminAuthMiddleware.verifyAdminToken, supplierValidator.validateRemoveSupplier, supplier.removeSupplier);

adminRouter.post("/inventory", adminAuthMiddleware.verifyAdminToken, inventoryManageValidator.validateProductNewStock, inventoryManage.addProductNewStock);
adminRouter.post("/inventory-transfer", adminAuthMiddleware.verifyAdminToken, inventoryManageValidator.validateInventoryTransfer, inventoryManage.inventoryProductTransfer);
adminRouter.post("/inventory-adjustment", adminAuthMiddleware.verifyAdminToken, inventoryManageValidator.validateInventoryAdjustment, inventoryManage.inventoryProductAdjustment)
adminRouter.get("/warehouse-inventory", adminAuthMiddleware.verifyAdminToken, inventoryManage.getWareHouseInventoryListing);

adminRouter.get("/wareHouse-batch/:wareHouseId", adminAuthMiddleware.verifyAdminToken, inventoryManage.getWareHouseBatchList);
adminRouter.get("/wareHouse-supplier/:wareHouseId", adminAuthMiddleware.verifyAdminToken, inventoryManage.getWareHouseSupplierList);
adminRouter.get("/warehouse-product/:wareHouseId", adminAuthMiddleware.verifyAdminToken, inventoryManage.getParticularWareHouseProductList);
adminRouter.get("/warehouse/:wareHouseId/all-product", adminAuthMiddleware.verifyAdminToken, inventoryManage.getWareHouseAllProduct);
adminRouter.get("/warehouse-transfer/:wareHouseId", adminAuthMiddleware.verifyAdminToken, inventoryManageValidator.validateWareHouseTransferFilter, inventoryManage.getWareHouseTransferList);
adminRouter.get("/warehouse-adjustment/:wareHouseId", adminAuthMiddleware.verifyAdminToken, inventoryManage.getWareHouseAdjustmentList);

adminRouter.post("/lead", adminAuthMiddleware.verifyAdminToken, leadValidator.validateNewLead, lead.addNewLead);
adminRouter.get("/lead", adminAuthMiddleware.verifyAdminToken, lead.getAllLead);
adminRouter.delete('/inactive-lead', adminAuthMiddleware.verifyAdminToken, lead.inActiveClientLead);
adminRouter.delete('/lead', adminAuthMiddleware.verifyAdminToken, leadValidator.validateInActiveLead, lead.inActiveLeadList);

adminRouter.get("/client-lead", adminAuthMiddleware.verifyAdminToken, lead.clientLeadList);
adminRouter.post('/custom-lead', adminAuthMiddleware.verifyAdminToken, lead.addCustomLead);
adminRouter.get('/custom-lead', adminAuthMiddleware.verifyAdminToken, lead.getLeadDetailsById);
adminRouter.put('/custom-lead', adminAuthMiddleware.verifyAdminToken, lead.updateLeadTags);
adminRouter.put('/remove-lead-tag', adminAuthMiddleware.verifyAdminToken, lead.removeLeadTag);
adminRouter.put('/lead-details', adminAuthMiddleware.verifyAdminToken, lead.updateLeadDetails);
adminRouter.put('/client-gst', adminAuthMiddleware.verifyAdminToken, lead.editClientGst);

adminRouter.post("/segment", adminAuthMiddleware.verifyAdminToken, segmentValidator.validateNewSegment, segment.addNewSegment);
adminRouter.get("/segment", adminAuthMiddleware.verifyAdminToken, segment.getAllSegment);
adminRouter.put('/segment', adminAuthMiddleware.verifyAdminToken, segmentValidator.validateEditSegment, segment.editSegment);
adminRouter.delete('/segment', adminAuthMiddleware.verifyAdminToken, segmentValidator.validateRemoveSegment, segment.removeSegment);

adminRouter.post("/custom-tag", adminAuthMiddleware.verifyAdminToken, customTagValidator.validateNewCustomTag, customTag.addNewCustomTag);
adminRouter.get("/custom-tag", adminAuthMiddleware.verifyAdminToken, customTag.getAllCustomTag);
adminRouter.put('/custom-tag', adminAuthMiddleware.verifyAdminToken, customTagValidator.validateEditCustomTag, customTag.editCustomTag);
adminRouter.delete('/custom-tag', adminAuthMiddleware.verifyAdminToken, customTagValidator.validateRemoveCustomTag, customTag.removeCustomTag);

adminRouter.post("/client-lead", adminAuthMiddleware.verifyAdminToken, clientLead.addNewClientLead);
adminRouter.post('/add-client', adminAuthMiddleware.verifyAdminToken, clientLeadValidator.validateNewClient, clientLead.addNewClient);
adminRouter.get("/client", adminAuthMiddleware.verifyAdminToken, clientLead.clientList);
adminRouter.get("/assigned-lead", adminAuthMiddleware.verifyAdminToken, clientLead.particularAssignLeadList);
adminRouter.get("/all-client", adminAuthMiddleware.verifyAdminToken, clientLead.allClientList);
adminRouter.put('/assign-lead', adminAuthMiddleware.verifyAdminToken,clientLead.assignLeadToSalesTeam);
adminRouter.get('/followups', adminAuthMiddleware.verifyAdminToken,clientLead.getFollowUpsByDate);

// adminRouter.put('/client-bank-detail', adminAuthMiddleware.verifyAdminToken, clientLeadValidator.validateClientBankDetails, clientLead.editClientBankDetails);

adminRouter.get("/order-invoice", adminAuthMiddleware.verifyAdminToken, order.viewOrderSummary);
adminRouter.post("/order", adminAuthMiddleware.verifyAdminToken, orderValidator.validateNewOrder, order.newOrder);
adminRouter.put("/order/:orderId/order-status", adminAuthMiddleware.verifyAdminToken, orderValidator.validateOrderStatus, order.updateOrderStatus);
adminRouter.get("/order", adminAuthMiddleware.verifyAdminToken, order.orderList);
adminRouter.get("/order/:orderId", adminAuthMiddleware.verifyAdminToken, order.particularOrder);
adminRouter.get("/client-lead", adminAuthMiddleware.verifyAdminToken, clientLead.clientLeadList);
adminRouter.put("/client-lead/:clientLeadId/custom-tag", adminAuthMiddleware.verifyAdminToken, clientLeadValidator.validateCustomTag, clientLead.addCustomTag);
adminRouter.put("/client-lead/:clientLeadId/order-status", adminAuthMiddleware.verifyAdminToken, clientLeadValidator.validateClientLeadStatus, clientLead.updateClientLeadStatus);
adminRouter.delete("/client-lead/:clientLeadId/custom-tag", adminAuthMiddleware.verifyAdminToken, clientLeadValidator.validateCustomTag, clientLead.deleteClientLeadCustomTag);
// adminRouter.post("/order/:orderId/cancel", adminAuthMiddleware.verifyAdminToken,  order.cancelOrder);
adminRouter.put("/order-cancel", adminAuthMiddleware.verifyAdminToken, orderValidator.validateOrderCancel, order.orderCancel);
adminRouter.get('/customers', adminAuthMiddleware.verifyAdminToken, order.getCustomerProfileWithOrders);
adminRouter.get('/customers-details', adminAuthMiddleware.verifyAdminToken, order.getCustomerProfileWithOrdersDetails);

adminRouter.post('/quotation', adminAuthMiddleware.verifyAdminToken, quotationValidator.validateNewQuotation, quotation.createQuotation);
adminRouter.get('/quotation', adminAuthMiddleware.verifyAdminToken, quotation.getQuotation);
adminRouter.get('/quotation-list', adminAuthMiddleware.verifyAdminToken, quotation.quotationList);
adminRouter.post('/quotation/:quotationId/quotation-status', adminAuthMiddleware.verifyAdminToken, quotationValidator.validateQuotationStatus, quotation.quotationStatus);
adminRouter.put('/quotation-shared', adminAuthMiddleware.verifyAdminToken, quotation.quotationsShared);
adminRouter.put('/quotation-update', adminAuthMiddleware.verifyAdminToken, quotation.updateQuotation);
adminRouter.get('/quotation-details', adminAuthMiddleware.verifyAdminToken, quotation.quotationDetails);



adminRouter.post('/general-setting', adminAuthMiddleware.verifyAdminToken, generalSettingValidator.validateGeneralSetting, generalSetting.insertGeneralSetting);
adminRouter.put('/general-setting', adminAuthMiddleware.verifyAdminToken, generalSettingValidator.validateUpdateGeneralSetting, generalSetting.updateGeneralSetting);
adminRouter.get('/general-setting', adminAuthMiddleware.verifyAdminToken, generalSetting.getGeneralSetting);
adminRouter.get('/quotation-invoice', adminAuthMiddleware.verifyAdminToken, quotation.quotationApprovedInvoice);
adminRouter.get('/quotation-invoice-list', adminAuthMiddleware.verifyAdminToken, quotation.quotationApprovedInvoiceList);
adminRouter.put('/transaction-status', adminAuthMiddleware.verifyAdminToken, quotation.updateTransactionLogStatus);
adminRouter.get('/order-cancel', adminAuthMiddleware.verifyAdminToken, order.allCancelOrderList);
// adminRouter.post('/order-return', adminAuthMiddleware.verifyAdminToken, order.returnAndRefund);
adminRouter.post('/order/refund-status', adminAuthMiddleware.verifyAdminToken, order.approveRefund);
adminRouter.post('/order-exchange', adminAuthMiddleware.verifyAdminToken, order.exchangeProduct);
adminRouter.post('/order-cancel-partial', adminAuthMiddleware.verifyAdminToken, order.partialOrderCancel);
adminRouter.post('/generate-order-from-quotation', adminAuthMiddleware.verifyAdminToken, order.generateOrderFromQuotation);
adminRouter.post('/order-return', adminAuthMiddleware.verifyAdminToken, order.orderReturn);


adminRouter.post('/invoice-data', adminAuthMiddleware.verifyAdminToken, invoiceDataValidator.validateNewInvoiceData, invoiceData.insertInvoiceData);
adminRouter.get('/invoice-data', adminAuthMiddleware.verifyAdminToken, invoiceData.getInvoiceData);
adminRouter.get('/active-invoice-details', adminAuthMiddleware.verifyAdminToken, invoiceData.getInvoiceActiveDetails);
adminRouter.put('/invoice-data', adminAuthMiddleware.verifyAdminToken, invoiceDataValidator.validateEditInvoiceData, invoiceData.editInvoiceData);
adminRouter.delete('/invoice-data', adminAuthMiddleware.verifyAdminToken, invoiceData.inActiveInvoiceData);
adminRouter.put('/active-invoice-data', adminAuthMiddleware.verifyAdminToken, invoiceData.showSelectedBankInInvoice);


adminRouter.get('/india-mart-lead', adminAuthMiddleware.verifyAdminToken, lead.getIndiaMartLeads);



adminRouter.get('/product-by-warehouse', adminAuthMiddleware.verifyAdminToken, product.getProductsByWarehouseId);
adminRouter.get('/daily-report', adminAuthMiddleware.verifyAdminToken, lead.getDailyReport);
adminRouter.get('/sales-list', adminAuthMiddleware.verifyAdminToken, lead.salesTelercallerList);
adminRouter.get('/lead-list', adminAuthMiddleware.verifyAdminToken, lead.allLeadList);
adminRouter.post('/excel-upload', adminAuthMiddleware.verifyAdminToken, lead.uploadClientExcel);


adminRouter.get('/total-leads-assign-by', adminAuthMiddleware.verifyAdminToken, lead.modifiedLeadsCountByUser);
adminRouter.get('/admin-analytics', adminAuthMiddleware.verifyAdminToken, lead.adminAnalytics);
adminRouter.get('/conversion-rates-lead', adminAuthMiddleware.verifyAdminToken, lead.conversionRatesLeadToSale);
adminRouter.get('/total-order-status', adminAuthMiddleware.verifyAdminToken, order.totalOrderStatusCount);
adminRouter.get('/last-ten-order', adminAuthMiddleware.verifyAdminToken, order.getLast10OrdersFIFO);
adminRouter.get('/sales-dashboard', adminAuthMiddleware.verifyAdminToken, lead.recentModifiedLeads);
adminRouter.get('/sales-analytics', adminAuthMiddleware.verifyAdminToken, lead.salesCountAnalytics);

//Unit Routes
adminRouter.post('/unit',  adminAuthMiddleware.verifyAdminToken,unitValidator.validateInsertUnit, unit.createUnit);
adminRouter.get('/unit', adminAuthMiddleware.verifyAdminToken, unit.getAllUnit);
adminRouter.put('/unit', adminAuthMiddleware.verifyAdminToken, unitValidator.validateEditUnit, unit.editUnit);
adminRouter.delete('/unit', adminAuthMiddleware.verifyAdminToken, unit.deleteUnit);


adminRouter.get('/low-stock-alert', adminAuthMiddleware.verifyAdminToken, reports.lowStockAlert);
adminRouter.get('/sales-consultant-wise-report', adminAuthMiddleware.verifyAdminToken, reports.SalesConsultantWiseReport);
adminRouter.get('/sales-activity-summary', adminAuthMiddleware.verifyAdminToken, reports.SalesActivitySummary);

module.exports = adminRouter;

