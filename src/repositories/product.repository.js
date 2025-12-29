const httpContext = require("express-http-context");
const { Product, Inventory } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require('mongoose');

class BrandRepository {

    async insertNewProduct(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Product.create({
                productName: req.productName,
                productImages: req.productImages,
                categoryId: req.categoryId,
                subCategoryId: req.subCategoryId || null,
                brandId: req.brandId,
                description: req.description,
                unitId: req.unitId,
                mrpPrice: req.mrpPrice,
                sellingPrice: req.sellingPrice,
                productTax: req.productTax,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async isProductExist(productName) {
        try {
            const filter = {
                productName: productName,
                isActive: true
            }
            const existsQuery = await Product.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async productList(req) {
        try {
            const filter = {
                isActive: true,
            }
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }
            if (req.searchData) {
                filter.$or = [
                    { productName: { $regex: req.searchData, $options: "i" } }
                ]
            }

            // Filter by categoryId
            if (req.categoryId) {
                filter.categoryId = req.categoryId;
            }

            // Filter by brandId
            if (req.brandId) {
                filter.brandId = req.brandId;
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                Product.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).populate("categoryId", "categoryName").populate("subCategoryId", "subCategoryName").populate("brandId", "brandName").populate("unitId", "unitName").lean(),
                Product.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);

            return {
                data: fetchQuery,
                totalPage
            };
        } catch (e) {
            throw e;
        }
    }

    async allProductList() {
        try {
            const filter = {
                status: dbStatus.active,
                isActive: true
            }
            const fetchQuery = await Product.find(filter).select("productName _id mrpPrice sellingPrice").populate("categoryId", "categoryName").populate("subCategoryId", "subCategoryName").populate("brandId", "brandName").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async editProduct(req, files) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.productId,
                isActive: true
            };
            const updateProduct = {
                productName: req.productName,
                categoryId: req.categoryId,
                // productImages:req.productImages,
                subCategoryId: req.subCategoryId || null,
                brandId: req.brandId,
                description: req.description,
                mrpPrice: req.mrpPrice,
                unitId: req.unitId,
                sellingPrice: req.sellingPrice,
                productTax: req.productTax,
                modifiedBy: loginDetails.loginId
            };

            if (req.files?.productImages) {
                updateProduct.productImages = req.files.productImages;
            }
            const options = { new: true }
            console.log(updateProduct, "updateProduct");

            const updatedProductQuery = await Product.findByIdAndUpdate(filter, updateProduct, options);
            return updatedProductQuery;
        } catch (e) {
            throw e;
        }
    }


    async inActiveProduct(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.productId,
            };
            const updateProduct = {
                isActive: false,
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true }
            const inActiveProductQuery = await Product.findByIdAndUpdate(filter, updateProduct, options);
            return inActiveProductQuery;
        } catch (e) {
            throw e;
        }
    }


    async getProductsByWarehouseId(query) {
        try {
            const ids = [].concat(query.wareHouseId);
            const warehouseIds = ids.map(id => {
                try {
                    return new mongoose.Types.ObjectId(id);
                } catch (err) {
                    console.error('Invalid ObjectId:', id);
                    return null;
                }
            }).filter(Boolean);

            if (warehouseIds.length === 0) {
                throw new Error('No valid warehouseIds provided');
            }

            console.log('Parsed warehouseIds:', warehouseIds);

            const pipeline = [
                {
                    $match: {
                        isActive: true,
                        wareHouseId: { $in: warehouseIds }
                    }
                },
                {
                    $lookup: {
                        from: 'crm_products',
                        localField: 'productId',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: {
                        path: '$productInfo',
                        preserveNullAndEmptyArrays: false
                    }
                },
                {
                    $lookup: {
                        from: "crm_units",
                        localField: "productInfo.unitId",
                        foreignField: "_id",
                        as: "unitResult"
                    }
                },
                {
                    $unwind: {
                        path: "$unitResult",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        productId: '$productInfo._id',
                        productName: '$productInfo.productName',
                        mrpPrice: '$productInfo.mrpPrice',
                        sellingPrice: '$productInfo.sellingPrice',
                        productTax: '$productInfo.productTax',
                        unitId: '$productInfo.unitId',
                        unitName: '$unitResult.unitName',
                        totalStock: '$totalStock'
                    }
                }
            ];

            const results = await Inventory.aggregate(pipeline);
            return results;
        } catch (error) {
            console.error('Error in getProductsByWarehouseId:', error);
            throw error;
        }
    }



    async getProductById(req) {
        try {
            const filter = {
                _id: req.productId,
            }
            console.log(filter, "FIlter");
            const getProductQuery = await Product.findOne(filter);
            console.log(getProductQuery, "getProductQuery");
            return getProductQuery;
        } catch (e) {
            throw e;
        }
    }


    async productDetails(req) {
        try {
            const filter = {
                isActive: true,
                _id: req.productId
            };
            const productDetailsQuery = await Product.findOne(filter);
            return productDetailsQuery;
        } catch (e) {
            throw e;
        }
    }



    async removeProductImage(req) {
        try {
            const filter = {
                isActive: true,
                _id: req.productId
            };

            const product = await Product.findOne(filter);

            const index = req.index;
            if (index < 0 || index >= product.productImages.length) {
                throw new Error("Invalid image index");
            }

            product.productImages.splice(index, 1);

            const removeProductImageQuery = await product.save();

            return removeProductImageQuery;
        } catch (e) {
            throw e;
        }
    }





}


module.exports = BrandRepository;