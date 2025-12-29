"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT, IMAGE_SERVER } = require("../config/server.config");
const ConflictError = require("../errors/conflict.error");
const NotFoundError = require("../errors/notFound.error");
const dateHelper = require("../utils/dateHelper");
const { uploadMultipleImage } = require("../utils/imageHelper");

class ProductService {
    constructor(productRepository) {
        this.productRepository = productRepository;
    }

    async addNewProduct(req, files, resp) {
        try {
            const productImageInArr = Array.isArray(files.productImages) ? files.productImages : [files.productImages]
            const isProductExist = await this.productRepository.isProductExist(req.productName);
            if (isProductExist) {
                throw new ConflictError("Product Name Already Exist", { data: req.productName });
            }
            const uploadMultiplImages = await uploadMultipleImage(productImageInArr, "crm_product_image");
            req.productImages = uploadMultiplImages;
            const insertNewSubCategory = await this.productRepository.insertNewProduct(req);
            return { _id: insertNewSubCategory._id };
        } catch (e) {
            throw e;
        }
    }


    async productList(req, resp) {
        try {
            let getProductList = await this.productRepository.productList(req);
            console.log(getProductList, "getProductList")
            getProductList.data = getProductList.data.map(product => ({
                ...product,
                categoryId: product.categoryId?._id || null,
                categoryName: product.categoryId?.categoryName || "",
                subCategoryId: product.subCategoryId?._id || null,
                subCategoryName: product.subCategoryId?.subCategoryName || "",
                brandId: product.brandId?._id || null,
                brandName: product.brandId?.brandName || "",
                unitId: product.unitId?._id || null,
                unitName: product.unitId?.unitName || "",
                addedDate: dateHelper.getDateInSlash(product.addedDate),
                productImages: product.productImages.map(item => `${IMAGE_SERVER}/${item}`)
            }));

            return getProductList;
        } catch (e) {
            throw e;
        }
    }



    async allProductList(req, resp) {
        try {
            let allProductList = await this.productRepository.allProductList();
            allProductList = allProductList.map(item => ({
                ...item,
                categoryId: item.categoryId._id,
                categoryName: item.categoryId.categoryName,
                subCategoryId: item.subCategoryId?._id || null,
                subCategoryName: item.subCategoryId?.subCategoryName || "",
                brandId: item.brandId._id,
                brandName: item.brandId.brandName
            }))
            return allProductList;
        } catch (e) {
            throw e;
        }
    }

    // async editProduct(req, files) {
    //     try {

    //         const productImageInArr = Array.isArray(files.productImages) ? files.productImages : [files.productImages];
    //         const uploadMultiplImages = await uploadMultipleImage(productImageInArr, "crm_product_image");

    //         const existingProduct = await this.productRepository.getProductById(req);
    //         const existingImages = existingProduct.productImages || [];
    //         req.productImages = [...existingImages, ...uploadMultiplImages];
    //         const editProduct = await this.productRepository.editProduct(req);
    //         return { _id: editProduct._id };
    //     } catch (e) {
    //         throw e;
    //     }
    // }

    async editProduct(req, files) {
        try {
            let uploadMultiplImages = [];
            if (files && files.productImages) {
                const productImageInArr = Array.isArray(files.productImages)
                    ? files.productImages
                    : [files.productImages];

                uploadMultiplImages = await uploadMultipleImage(productImageInArr, "crm_product_image");
            }

            // ✅ Get existing product
            const existingProduct = await this.productRepository.getProductById(req);
            const existingImages = existingProduct?.productImages || [];

            // ✅ Merge existing + new
            req.productImages = [...existingImages, ...uploadMultiplImages];

            // ✅ Update product
            const editProduct = await this.productRepository.editProduct(req);

            return { _id: editProduct._id };
        } catch (e) {
            throw e;
        }
    }


    async inActiveProduct(req, files, resp) {
        try {
            const inactiveProduct = await this.productRepository.inActiveProduct(req);
            return { _id: inactiveProduct._id };
        } catch (e) {
            throw e;
        }
    }

    async getProductsByWarehouseId(req) {
        try {
            const getProductsByWarehouseIdQuery = await this.productRepository.getProductsByWarehouseId(req);
            return getProductsByWarehouseIdQuery;
        } catch (e) {
            throw e;
        }
    }


    async productDetails(req) {
        try {
            const productDetailsQuery = await this.productRepository.productDetails(req);
            if (productDetailsQuery.productImages && productDetailsQuery.productImages.length > 0) {
                productDetailsQuery.productImages = productDetailsQuery.productImages.map(img =>
                    `${process.env.IMAGE_SERVER}/${img}`
                );
            } else {
                productDetailsQuery.productImages = [];
            }

            return productDetailsQuery;
        } catch (e) {
            throw e;
        }
    }



    async removeProductImage(req) {
        try {
            const removeProductImageQuery = await this.productRepository.removeProductImage(req);
            return { _id: removeProductImageQuery._id };
        } catch (e) {
            throw e;
        }
    }

}

module.exports = ProductService;