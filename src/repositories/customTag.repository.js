const httpContext = require("express-http-context");
const { CustomTag, Segment } = require("../modals");
const { defaultPagination } = require("../utils/constants");


class CustomTagRepository {

    async isCustomTagExist(customTagName) {
        try {
            const filter = {
                customTagName: customTagName,
                isActive: true
            }
            const existsQuery = await CustomTag.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewCustomTag(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await CustomTag.create({
                customTagName: req.customTagName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            })
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async customTagList(req) {
        try {
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = {
                _id: -1
            }
            const filter = {
                isActive: true
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                CustomTag.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                CustomTag.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }


    async editCustomTag(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                _id: req.customId
            };
            const update = {
                customTagName: req.customTagName,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            };
            const options = { new: true };
            const editCustomTagsQuery = await CustomTag.findByIdAndUpdate(filter, update, options);
            return editCustomTagsQuery;
        } catch (e) {
            throw e;
        }
    }


    async removeCustomTag(req) {
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                isActive: true,
                _id: req.customId
            };

            const update = {
                isActive: false,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date()
            }

            const options = { new: true };
            const removeCustomTagQuery = await CustomTag.findByIdAndUpdate(filter, update, options);
            return removeCustomTagQuery;
        } catch (e) {
            throw e;
        }
    }

}


module.exports = CustomTagRepository;