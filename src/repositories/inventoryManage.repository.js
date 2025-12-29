const httpContext = require("express-http-context");
const { Inventory, InventoryBatchSupplier, InventoryTransfer, InventoryAdjustment, WareHouse } = require("../modals");
const { default: mongoose } = require("mongoose");
const { defaultPagination, transferFilter } = require("../utils/constants");


class InventoryManageRepository {

    async addProductNewStock(req) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            const filterInventory = {
                wareHouseId: req.wareHouseId,
                productId: req.productId,
            }
            const insertOrUpdateInventory = {
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                },
                $inc: {
                    totalStock: req.totalStock
                },
                $setOnInsert: {
                    wareHouseId: req.wareHouseId,
                    productId: req.productId,
                    reOrderLevel: req.reOrderLevel,
                    addedBy: loginDetails.loginId,
                }
            }
            const options = {
                new: true,
                upsert: true
            }
            const insertOrUpdateQuery = await Inventory.findOneAndUpdate(filterInventory, insertOrUpdateInventory, options).session(session);
            if (!insertOrUpdateQuery?._id) {
                throw new Error("Inventory Not Handle Properly");
            }
            const filterInventoryBatchSupplier = {
                batchId: req.batchId,
                supplierId: req.supplierId,
            }
            const updateOrInsertInventoryBatchSupplier = {
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                },
                $inc: {
                    totalStock: req.totalStock
                },
                $setOnInsert: {
                    inventoryId: insertOrUpdateQuery._id,
                    wareHouseId: insertOrUpdateQuery.wareHouseId,
                    productId: insertOrUpdateQuery.productId,
                    batchId: req.batchId,
                    supplierId: req.supplierId,
                    expiryDate: req.expiryDate,
                    addedBy: loginDetails.loginId,
                }
            }
            const insertOrUpdateQuery2 = await InventoryBatchSupplier.findOneAndUpdate(filterInventoryBatchSupplier, updateOrInsertInventoryBatchSupplier, options).session(session);
            if (!insertOrUpdateQuery2?._id) {
                throw new Error("Inventory Batch Supplier Not Handle Properly");
            }
            await session.commitTransaction();
            return insertOrUpdateQuery;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }


    async getFromWareHouseProductInfo(req, resp) {
        try {
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(req.fromWareHouseId),
                productId: new mongoose.Types.ObjectId(req.productId),
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_inventory_batch_suppliers",
                        let: {
                            inventoryId: "$_id",
                            batchId: new mongoose.Types.ObjectId(req.batchId),
                            supplierId: new mongoose.Types.ObjectId(req.supplierId)
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$inventoryId", "$$inventoryId"] },
                                            { $eq: ["$batchId", "$$batchId"] },
                                            { $eq: ["$supplierId", "$$supplierId"] },
                                            { $ne: ["$totalStock", 0] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "inventoryBatchSupplier"
                    }
                },
                {
                    $addFields: {
                        inventoryBatchSupplier: {
                            $arrayElemAt: ["$inventoryBatchSupplier", 0]
                        }
                    }
                }
            ]
            const fetchQuery = await Inventory.aggregate(aggregatePipeline);
            return fetchQuery[0];
        } catch (e) {
            throw e;
        }
    }


    async inventoryProductTransfer(req, resp) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            const filterFromInventory = {
                _id: req.fromInventoryId
            }
            const updateFromInventory = {
                $inc: {
                    totalStock: -req.totalStock
                },
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                }
            }
            const options = {
                new: true
            }
            const updateInventory1 = await Inventory.findByIdAndUpdate(filterFromInventory, updateFromInventory, options).session(session);
            if (!updateInventory1?._id) {
                throw new Error("From Inventory Not Updated");
            }
            const filterFromInventoryBatch = {
                _id: req.fromInventoryBatchSupplierId
            }
            const updateFromInventoryBatchSupplier = {
                $inc: {
                    totalStock: -req.totalStock
                },
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                }
            }
            const updateBatchSupplier1 = await InventoryBatchSupplier.findByIdAndUpdate(filterFromInventoryBatch, updateFromInventoryBatchSupplier, options).session(session);
            if (!updateBatchSupplier1?._id) {
                throw new Error("From Batch Supplier Not Updated");
            }
            const filterToInventory = {
                wareHouseId: req.toWareHouseId,
                productId: req.productId
            }
            const updateToInventory = {
                $inc: {
                    totalStock: req.totalStock
                },
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                },
                $setOnInsert: {
                    wareHouseId: req.wareHouseId,
                    productId: req.productId,
                    addedBy: loginDetails.loginId,
                    addedDate: new Date()
                }
            }
            const insertOrUpdateOptions = {
                new: true,
                upsert: true
            }
            const insertOrUpdateInventory2 = await Inventory.findOneAndUpdate(filterToInventory, updateToInventory, insertOrUpdateOptions).session(session);
            if (!insertOrUpdateInventory2?._id) {
                throw new Error("To Inventory Not Updated");
            }
            const filterToInventoryBatch = {
                inventoryId: insertOrUpdateInventory2._id,
                batchId: req.batchId,
                supplierId: req.supplierId
            }
            const updateToInventoryBatch = {
                $inc: {
                    totalStock: req.totalStock
                },
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                },
                $setOnInsert: {
                    inventoryId: insertOrUpdateInventory2._id,
                    batchId: req.batchId,
                    supplierId: req.supplierId,
                    expiryDate: req.expiryDate ? new Date(req.expiryDate) : null,
                    addedBy: loginDetails.loginId,
                    addedDate: new Date()
                }
            }
            const insertOrUpdateBatchSupplier2 = await InventoryBatchSupplier.findOneAndUpdate(filterToInventoryBatch, updateToInventoryBatch, insertOrUpdateOptions).session(session);
            if (!insertOrUpdateBatchSupplier2?._id) {
                throw new Error("To Batch Supplier Not Updated");
            }
            const insertedObject = new InventoryTransfer({
                fromWareHouseId: req.fromWareHouseId,
                toWareHouseId: req.toWareHouseId,
                productId: req.productId,
                batchId: req.batchId,
                supplierId: req.supplierId,
                totalStock: req.totalStock,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            });
            const insertQuery = await insertedObject.save({ session });
            if (!insertQuery?._id) {
                throw new Error("Inventory Transfer Not Created")
            }
            await session.commitTransaction();
            return insertOrUpdateInventory2;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }

    async inventoryProductAdjustment(req, resp) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const loginDetails = httpContext.get("loginDetails");
            const filterInventory = {
                _id: req.inventoryId
            }
            const updateInventory = {
                $inc: {
                    discrepancyStock: req.discrepancyStock,
                    totalStock: req.totalStock
                },
                $set: {
                    modifiedBy: loginDetails.loginId,
                    modifiedDate: new Date()
                }
            }
            const options = {
                new: true,
                upsert: true
            }
            const updateQuery1 = await Inventory.findByIdAndUpdate(filterInventory, updateInventory, options).session(session);
            if (!updateQuery1?._id) {
                throw new Error("Inventory Not Updated");
            }
            if (req.adjustmentType === "LOST" || req.adjustmentType === "RETURN") {
                const filter = {
                    inventoryId: req.inventoryId,
                    batchId: req.batchId,
                    supplierId: req.supplierId
                }
                const update = {
                    $inc: {
                        totalStock: req.totalStock
                    },
                    $set: {
                        modifiedBy: loginDetails.loginId,
                        modifiedDate: new Date()
                    }
                }
                const options = {
                    new: true,
                    upsert: true
                }
                const updateQuery2 = await InventoryBatchSupplier.findOneAndUpdate(filter, update, options).session(session);
                if (!updateQuery2?._id) {
                    throw new Error("Inventory Batch Supplier Not Updated");
                }
            }
            const insertedObject = new InventoryAdjustment({
                inventoryId: req.inventoryId,
                wareHouseId: req.wareHouseId,
                productId: updateQuery1.productId,
                adjustmentType: req.adjustmentType,
                quantity: req.quantity,
                reason: req.reason,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            const insertQuery = await insertedObject.save({ session });
            if (!insertQuery?._id) {
                throw new Error("Inventory Adjustment Not Inserted");
            }
            await session.commitTransaction();
            return insertQuery;
        } catch (e) {
            await session.abortTransaction();
            throw e;
        } finally {
            await session.endSession();
        }
    }

    async wareHouseInventoryListing(req, params) {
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
                    { wareHouseName: { $regex: req.searchData, $options: "i" } }
                ]
            }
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
                        from: "crm_inventories",
                        localField: "_id",
                        foreignField: "wareHouseId",
                        as: "productList"
                    }
                },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "addedBy",
                        foreignField: "_id",
                        as: "addedVia"
                    }
                },
                {
                    $addFields: {
                        totalProducts: { $size: "$productList" },
                        totalStock: { $sum: "$productList.totalStock" },
                        totalDiscrepancyStock: { $sum: "$productList.discrepancyStock" },
                        addedVia: {
                            $arrayElemAt: ["$addedVia.fullName", 0]
                        }
                    }
                },
                {
                    $project: {
                        productList: 0,
                        fullAddress: 0
                    }
                }
            ]
            const [fetchQuery, totalDocuments] = await Promise.all([
                WareHouse.aggregate(aggregatePipeline),
                WareHouse.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage)
            return { data: fetchQuery, totalPage }
        } catch (e) {
            throw e;
        }
    }

    async getBatchOrSupplierInventoryId(batchId, supplierId) {
        try {
            const filter = {};
            if (batchId) {
                filter.batchId = batchId;
            }
            if (supplierId) {
                filter.supplierId = supplierId;
            }
            const fetchQuery = await InventoryBatchSupplier.find(filter).select("inventoryId").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async wareHouseBatchList(params) {
        try {
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(params.wareHouseId)
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_batches",
                        localField: "batchId",
                        foreignField: "_id",
                        as: "batchId"
                    }
                },
                {
                    $addFields: {
                        batchId: {
                            $arrayElemAt: ["$batchId", 0]
                        }
                    }
                },
                {
                    $project: {
                        batchId: 1
                    }
                }
            ]
            const fetchQuery = await InventoryBatchSupplier.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async wareHouseSupplierList(params) {
        try {
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(params.wareHouseId)
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_suppliers",
                        localField: "supplierId",
                        foreignField: "_id",
                        as: "supplierId"
                    }
                },
                {
                    $addFields: {
                        supplierId: {
                            $arrayElemAt: ["$supplierId", 0]
                        }
                    }
                },
                {
                    $project: {
                        supplierId: 1
                    }
                }
            ]
            const fetchQuery = await InventoryBatchSupplier.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async wareHouseProductList(query, params, inventoryIds) {
        try {
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(params.wareHouseId),
                isActive: true
            }
            if (inventoryIds.length) {
                filter._id = { $in: inventoryIds };
            }
            const currentPage = query.currentPage && +query.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +query.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }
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
                        from: "crm_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productId"
                    }
                },
                {
                    $addFields: {
                        productId: {
                            $arrayElemAt: ["$productId", 0]
                        }
                    }
                },
                {
                    $lookup: {
                        from: "crm_categories",
                        localField: "productId.categoryId",
                        foreignField: "_id",
                        as: "productId.categoryName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_sub_categories",
                        localField: "productId.subCategoryId",
                        foreignField: "_id",
                        as: "productId.subCategoryName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_brands",
                        localField: "productId.brandId",
                        foreignField: "_id",
                        as: "productId.brandName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "addedBy",
                        foreignField: "_id",
                        as: "addedVia"
                    }
                },
                {
                    $addFields: {
                        "productId.categoryName": {
                            $arrayElemAt: ["$productId.categoryName.categoryName", 0]
                        },
                        "productId.subCategoryName": {
                            $arrayElemAt: ["$productId.subCategoryName.subCategoryName", 0]
                        },
                        "productId.brandName": {
                            $arrayElemAt: ["$productId.brandName.brandName", 0]
                        },
                        addedVia: {
                            $arrayElemAt: ["$addedVia.fullName", 0]
                        }
                    }
                }
            ]
            const [fetchQuery, totalDocuments] = await Promise.all([
                Inventory.aggregate(aggregatePipeline),
                Inventory.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage)
            return { data: fetchQuery, totalPage }
        } catch (e) {
            throw e;
        }
    }

    async wareHouseAllProduct(params) {
        try {
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(params.wareHouseId),
                isActive: true
            }

            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productId"
                    }
                },
                {
                    $addFields: {
                        productId: {
                            $arrayElemAt: ["$productId", 0]
                        }
                    }
                }
            ]
            const fetchQuery = await Inventory.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async wareHouseTransferList(params, query) {
        try {
            const filter = {};
            if (query.transferFilter === transferFilter.transferSent) {
                filter.fromWareHouseId = new mongoose.Types.ObjectId(params.wareHouseId);
            }
            if (query.transferFilter === transferFilter.transferReceived) {
                filter.toWareHouseId = new mongoose.Types.ObjectId(params.wareHouseId);
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "fromWareHouseId",
                        foreignField: "_id",
                        as: "fromWareHouseName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_warehouses",
                        localField: "toWareHouseId",
                        foreignField: "_id",
                        as: "toWareHouseName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_batches",
                        localField: "batchId",
                        foreignField: "_id",
                        as: "batchName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_suppliers",
                        localField: "supplierId",
                        foreignField: "_id",
                        as: "supplierName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "addedBy",
                        foreignField: "_id",
                        as: "addedVia"
                    }
                },
                {
                    $addFields: {
                        fromWareHouseName: {
                            $arrayElemAt: ["$fromWareHouseName.wareHouseName", 0]
                        },
                        toWareHouseName: {
                            $arrayElemAt: ["$toWareHouseName.wareHouseName", 0]
                        },
                        productName: {
                            $arrayElemAt: ["$productName.productName", 0]
                        },
                        batchName: {
                            $arrayElemAt: ["$batchName.batchName", 0]
                        },
                        supplierName: {
                            $arrayElemAt: ["$supplierName.supplierName", 0]
                        },
                        addedVia: {
                            $arrayElemAt: ["$addedVia.fullName", 0]
                        }
                    }
                }
            ]
            const fetchQuery = await InventoryTransfer.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async wareHouseAdjustmentList(params) {
        try {
            // const 
            const filter = {
                wareHouseId: new mongoose.Types.ObjectId(params.wareHouseId)
            }
            const aggregatePipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "crm_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productName"
                    }
                },
                {
                    $lookup: {
                        from: "crm_admin_profiles",
                        localField: "addedBy",
                        foreignField: "_id",
                        as: "addedVia"
                    }
                },
                {
                    $addFields: {
                        productName: {
                            $arrayElemAt: ["$productName.productName", 0]
                        },
                        addedVia: {
                            $arrayElemAt: ["$addedVia.fullName", 0]
                        }
                    }
                }
            ]
            const fetchQuery = InventoryAdjustment.aggregate(aggregatePipeline);
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = InventoryManageRepository;