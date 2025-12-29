"use strict";

const ConflictError = require("../errors/conflict.error");

class WareHouseService {
    constructor(wareHouseRepository) {
        this.wareHouseRepository = wareHouseRepository;
    }

    async addNewWareHouse(req, resp) {
        try {
            const isWareHouseExist = await this.wareHouseRepository.isWareHouseExist(req.wareHouseName);
            if(isWareHouseExist){
                throw new ConflictError("WareHouse Already Exist",{data:req.wareHouseName});
            }
            const addNewWareHouse = await this.wareHouseRepository.addNewWareHouse(req);
            return {_id: addNewWareHouse._id};
        } catch (e) {
            throw e;
        }
    }

    async getWareHouseList(req,resp) {
        try{
            const getWareHouseList = await this.wareHouseRepository.getWareHouseList(req);
            return getWareHouseList;
        }catch(e){
            throw e;
        }
    }

    async getAllWareHouse(req,resp) {
        try{
            const getAllWareHouse = await this.wareHouseRepository.getAllWareHouse();
            return getAllWareHouse;
        }catch(e){
            throw e;
        }
    }


    async editWareHouse(req, resp) {
        try {
            const editWareHouseQuery = await this.wareHouseRepository.editWareHouse(req);
            return {_id:editWareHouseQuery._id}
        } catch (e) {
            throw e;
        }
    }

    async removeWareHouse(req){
        try {
            const removeWareHouseQuery = await this.wareHouseRepository.removeWareHouse(req);
            return {_id:removeWareHouseQuery._id}
        } catch (e) {
            throw e;
        }
    }
}

module.exports = WareHouseService;