"use strict";

const { IMAGE_SERVER } = require("../config/server.config");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");
const dateHelper = require("../utils/dateHelper");

class InventoryManageService {
    constructor(inventoryManageRepository) {
        this.inventoryManageRepository = inventoryManageRepository;
    }

    async addProductNewStock(req, resp) {
        try {
            req.expiryDate = req.expiryDate ? dateHelper.newDateFormateDate(req.expiryDate) : null;
            const addProductNewStock = await this.inventoryManageRepository.addProductNewStock(req);
            return { _id: addProductNewStock._id };
        } catch (e) {
            throw e;
        }
    }

    async inventoryProductTransfer(req, resp) {
        try {
            const getFromWareHouseProductInfo = await this.inventoryManageRepository.getFromWareHouseProductInfo(req);
            if (!(getFromWareHouseProductInfo && getFromWareHouseProductInfo.inventoryBatchSupplier)) {
                throw new NotFoundError("Batch/Supplier Not Match With 'From WareHouse'", req);
            }
            if (getFromWareHouseProductInfo.inventoryBatchSupplier.totalStock < req.totalStock) {
                throw new ConflictError("Insufficent Stock In Select Batch Of WareHouse", req);
            }
            req.fromInventoryId = getFromWareHouseProductInfo._id;
            req.productId = getFromWareHouseProductInfo.productId;
            req.fromInventoryBatchSupplierId = getFromWareHouseProductInfo.inventoryBatchSupplier._id;
            req.expiryDate = getFromWareHouseProductInfo.inventoryBatchSupplier.expiryDate;
            const inventoryProductTransfer = await this.inventoryManageRepository.inventoryProductTransfer(req);
            return { _id: inventoryProductTransfer._id };
        } catch (e) {
            throw e;
        }
    }



    async inventoryProductAdjustment(req, resp) {
        try {
            req.discrepancyStock = 0;
            if (req.adjustmentType === "LOST") {
                req.totalStock = -req.quantity;
            }
            if (req.adjustmentType === "RETURN") {
                req.totalStock = req.quantity;
            }
            if (req.adjustmentType === "DAMAGE") {
                req.totalStock = 0;
                req.discrepancyStock = req.quantity;
            }
            const inventoryProductAdjustment = await this.inventoryManageRepository.inventoryProductAdjustment(req);
            return { _id: inventoryProductAdjustment._id };
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseInventoryListing(query, params, resp) {
        try {
            const wareHouseInventoryList = await this.inventoryManageRepository.wareHouseInventoryListing(query, params);
            wareHouseInventoryList.data = wareHouseInventoryList.data.map(item => ({
                ...item,
                addedDate: `${dateHelper.getDateInSlash(item.addedDate)}, ${dateHelper.timeInAMPM(item.addedDate)}`
            }))
            return wareHouseInventoryList;
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseBatchList(params) {
        try {
            let wareHouseBatchList = await this.inventoryManageRepository.wareHouseBatchList(params)
            wareHouseBatchList = wareHouseBatchList.map(item => ({
                _id: item.batchId._id,
                batchName: item.batchId.batchName
            }))
            return wareHouseBatchList;
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseSupplierList(params) {
        try {
            let wareHouseSupplierList = await this.inventoryManageRepository.wareHouseSupplierList(params)
            wareHouseSupplierList = wareHouseSupplierList.map(item => ({
                _id: item.supplierId._id,
                supplierName: item.supplierId.supplierName
            }))
            return wareHouseSupplierList;
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseProductList(query, params, resp) {
        try {
            const batchOrSupplierInventoryId = query.batchId || query.supplierId ? await this.inventoryManageRepository.getBatchOrSupplierInventoryId(query.batchId, query.supplierId) : [];
            const filteredInventoryId = batchOrSupplierInventoryId.map(item => item.inventoryId);
            const wareHouseProductList = await this.inventoryManageRepository.wareHouseProductList(query, params, filteredInventoryId);
            wareHouseProductList.data = wareHouseProductList.data.map(item => ({
                _id: item._id,
                productId: item.productId._id,
                productName: item.productId.productName,
                // productImages: item.productId.productImages.map(image => `${IMAGE_SERVER}/${image}`),
                productImages: Array.isArray(item.productId.productImages) ? item.productId.productImages.map(image => `${IMAGE_SERVER}/${image}`) : [],
                categoryId: item.productId.categoryId,
                categoryName: item.productId.categoryName,
                subCategoryId: item.productId.subCategoryId,
                brandId: item.productId.brandId,
                brandName: item.productId.brandName,
                description: item.productId.description,
                mrpPrice: item.productId.mrpPrice,
                sellingPrice: item.productId.sellingPrice,
                wareHouseId: item.wareHouseId,
                reOrderLevel: item.reOrderLevel,
                totalStock: item.totalStock,
                discrepancyStock: item.discrepancyStock,
                status: item.status,
                addedBy: item.addedBy,
                addedVia: item.addedVia,
                addedDate: `${dateHelper.getDateInSlash(item.addedDate)}, ${dateHelper.timeInAMPM(item.addedDate)}`
            }))
            return wareHouseProductList;
        } catch (e) {
            throw e;
        }
    }


    async getWareHouseAllProduct(params) {
        try {
            let wareHouseAllProduct = await this.inventoryManageRepository.wareHouseAllProduct(params);
           
            wareHouseAllProduct = wareHouseAllProduct
                .filter(item => item.productId)
                .map(item => ({
                    _id: item._id,
                    productId: item.productId._id,
                    productName: item.productId.productName,
                    productImages: item.productId.productImages.map(image => `${IMAGE_SERVER}/${image}`)
                }));

            return wareHouseAllProduct;
        } catch (e) {
            throw e;
        }
    }



    async getWareHouseTransferList(params, query, resp) {
        try {
            let wareHouseTransferList = await this.inventoryManageRepository.wareHouseTransferList(params, query);
            wareHouseTransferList = wareHouseTransferList.map(item => ({
                ...item,
                addedDate: `${dateHelper.getDateInSlash(item.addedDate)}, ${dateHelper.timeInAMPM(item.addedDate)}`
            }))
            return wareHouseTransferList;
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseAdjustmentList(params, query, resp) {
        try {
            let wareHouseAdjustmentList = await this.inventoryManageRepository.wareHouseAdjustmentList(params, query);
            wareHouseAdjustmentList = wareHouseAdjustmentList.map(item => ({
                ...item,
                addedDate: `${dateHelper.getDateInSlash(item.addedDate)}, ${dateHelper.timeInAMPM(item.addedDate)}`
            }))
            return wareHouseAdjustmentList;
        } catch (e) {
            throw e;
        }
    }

}

module.exports = InventoryManageService;