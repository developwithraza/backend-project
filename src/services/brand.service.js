"use strict";
const jwt = require("jsonwebtoken");
const { JWT_TOKEN_SALT } = require("../config/server.config");
const ConflictError = require("../errors/conflict.error");
const dateHelper = require("../utils/dateHelper");
const NotFoundError = require("../errors/notFound.error");

class BrandService {
    constructor(brandRepository) {
        this.brandRepository = brandRepository;
    }

    async addNewBrand(req, resp) {
        try {
            const isBrandExist = await this.brandRepository.isBrandExist(req.brandName);
            if (isBrandExist) {
                throw new ConflictError("Brand Name Already Exist", { data: req.brandName });
            }
            const insertNewBrand = await this.brandRepository.insertNewBrand(req);
            return { _id: insertNewBrand._id };
        } catch (e) {
            throw e;
        }
    }


    async brandList(req, resp) {
        try{
            const getBrandList = await this.brandRepository.brandList(req);
            getBrandList.data = getBrandList.data.map(brand => ({
                ...brand,
                addedDate: dateHelper.getDateInSlash(brand.addedDate)
            }))
            return getBrandList;
        }catch(e){
            throw e;
        }
    }


    async allBrandList(req,resp) {
        try{
            const allBrandList = await this.brandRepository.allBrandList(req);
            return allBrandList
        }catch(e){
            throw e;
        }
    }

    async deleteBrand(params,resp){
        try{
            const deleteBrand = await this.brandRepository.deleteBrand(params.brandId);
            return {_id: deleteBrand._id}
        }catch(e){
            throw e;
        }
    }


    async editBrand(req) {
        try {
            const editBrandQuery = await this.brandRepository.editBrand(req);
            return {_id:editBrandQuery._id}
        } catch (e) {
            throw e;
        }
    }


}

module.exports = BrandService;