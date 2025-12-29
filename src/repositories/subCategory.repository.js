const httpContext = require("express-http-context");
const { SubCategory } = require("../modals");
const { defaultPagination, dbStatus } = require("../utils/constants");
const mongoose = require("mongoose");

class SubCategoryRepository {

    async insertNewSubCategory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await SubCategory.create({
                subCategoryName: req.subCategoryName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async isSubCategoryExist(subCategoryName) {
        try {
            const filter = {
                subCategoryName: subCategoryName,
                isActive: true
            }
            const existsQuery = await SubCategory.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async subCategoryList(req) {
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
                    { subCategoryName: { $regex: req.searchData, $options: "i" } }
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
                        let: { subCategoryId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$isActive", true] },
                                            { $eq: ["$subCategoryId", "$$subCategoryId"] }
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
                SubCategory.aggregate(aggregatePipeline),
                SubCategory.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }

    async allSubCategoryList() {
        try {
            const filter = {
                status: dbStatus.active,
                isActive: true
            }
            const fetchQuery = await SubCategory.find(filter).select("subCategoryName _id").lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async deleteSubCategory(subCategoryId) {
        try {
            const filter = {
                _id: subCategoryId
            }
            const update = {
                isActive: false
            }
            const options = {
                new: true
            }
            const updateQuery = await SubCategory.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async editSubCategory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                 isActive: true,
                _id: new mongoose.Types.ObjectId(req.subCategoryId),
            };


            const update = {
                subCategoryName: req.subCategoryName,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date(),
            }

            const options = { new: true };

            const editSubCategoryQuery = await SubCategory.findByIdAndUpdate(filter, update, options);
            return editSubCategoryQuery;
        } catch (e) {
            throw e;
        }
    }
}


module.exports = SubCategoryRepository;