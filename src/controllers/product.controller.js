"use strict";
const { response } = require("../utils/apiResponse");
const BadRequestError = require("../errors/badRequest.error");
const ProductRepository = require("../repositories/product.repository");
const ProductService = require("../services/product.service");
const { isImageCorrectFormat, uploadMultipleImage } = require("../utils/imageHelper");

const productService = new ProductService(new ProductRepository());

module.exports.addNewProduct = async (req, resp, next) => {
    try {
        if (!req.files) {
            throw new BadRequestError("Product Image is Required");
        }
        isImageCorrectFormat(req.files.productImages);
        const insertNewProduct = await productService.addNewProduct(req.body, req.files);
        const responseData = response(201, "Inserted Successfully", insertNewProduct, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.productList = async (req, resp, next) => {
    try {
        const productList = await productService.productList(req.query);
        productList.data = productList.data.map((item)=>{
            return({
                ...item,
                unitName: item.unitName ? item.unitName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') :''
            })
        })
        const responseData = response(200, "Product List", productList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.allProductList = async (req, resp, next) => {
    try {
        const allProductList = await productService.allProductList();
        const responseData = response(200, "All Product List", allProductList, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}

module.exports.editProduct = async (req, resp, next) => {
    try {

        if (req.files && req.files?.productImages) {
            isImageCorrectFormat(req.files?.productImages);
        }
        const updateProduct = await productService.editProduct(req.body, req.files);
        const responseData = response(201, "Product Updated Successfully", updateProduct, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.inActiveProduct = async (req, resp, next) => {
    try {
        const inActiveProduct = await productService.inActiveProduct(req.body);
        const responseData = response(201, "Remove Successfully", inActiveProduct, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}



module.exports.getProductsByWarehouseId = async (req, resp, next) => {
    try {
        const getProductsByWarehouseIdQuery = await productService.getProductsByWarehouseId(req.query);
        const responseData = response(200, "Get Product Successfully", getProductsByWarehouseIdQuery, req);
        resp.status(200).json(responseData);

    } catch (e) {
        next(e);
    }
}



module.exports.productDetails = async (req, resp, next) => {
    try {
        const productDetailsQuery = await productService.productDetails(req.query);
        const responseData = response(200, "Get Product Details Successfully", productDetailsQuery, req);
        resp.status(200).json(responseData);
    } catch (e) {
        next(e);
    }
}


module.exports.removeProductImage = async (req, resp, next) => {
    try {
        const removeProductImageQuery = await productService.removeProductImage(req.body);
        const responseData = response(201, "Remove product image successfully", removeProductImageQuery, req);
        resp.status(201).json(responseData);
    } catch (e) {
        next(e);
    }
}