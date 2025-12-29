const httpContext = require("express-http-context");
const { Category } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require('mongoose');

class CategoryRepository {

    async insertNewCategory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Category.create({
                categoryName: req.categoryName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async isCategoryExist(categoryName) {
        try {
            const filter = {
                categoryName: categoryName,
                isActive: true
            }
            const existsQuery = await Category.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async categoryList(req) {
        try {
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }
            const filter = {
                isActive: true
            }
            if (req.searchData) {
                filter.$or = [
                    { categoryName: { $regex: req.searchData, $options: "i" } }
                ]
            }
            const aggregatePipeline = [
                {
                    $match: filter,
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
                        let: { categoryId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$isActive", true] },
                                            { $eq: ["$categoryId", "$$categoryId"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "totalProducts"
                    }
                },
                {
                    $addFields: {
                        totalProducts: {
                            $size: "$totalProducts"
                        }
                    }
                }
            ];
            const [fetchQuery, totalDocuments] = await Promise.all([
                Category.aggregate(aggregatePipeline),
                Category.countDocuments(filter).lean()
            ])

            const totalPage = Math.ceil(totalDocuments / itemsPerPage);

            return {
                data: fetchQuery,
                totalPage
            };
        } catch (e) {
            throw e;
        }
    }

    async allCategoryList(req) {
        try {
            const filter = {
                status: dbStatus.active,
                isActive: true
            }
            const fetchQuery = await Category.find(filter).select("categoryName _id").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async deleteCategory(categoryId) {
        try {
            const filter = {
                _id: categoryId
            }
            const update = {
                isActive: false
            }
            const options = {
                new: true
            }
            const fetchQuery = await Category.findByIdAndUpdate(filter, update, options).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async editCategory(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id:new mongoose.Types.ObjectId(req.categoryId),
                isActive: true
            }
            const update = {
                categoryName: req.categoryName,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId,
            };

            const options = {
                new: true,
            };

            const updatedCategoryQuery = await Category.findByIdAndUpdate(filter, update, options);
            return updatedCategoryQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = CategoryRepository;