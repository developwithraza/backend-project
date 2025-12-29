const httpContext = require("express-http-context");
const { Segment } = require("../modals");
const { defaultPagination } = require("../utils/constants");



class SegmentRepository {

    async isSegmentExist(segmentName) {
        try {
            const filter = {
                segmentName: segmentName,
                isActive: true
            }
            const existsQuery = await Segment.exists(filter).lean();
            return existsQuery;
        } catch (e) {
            throw e;
        }
    }

    async addNewSegment(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const insertQuery = await Segment.create({
                segmentName: req.segmentName,
                addedBy: loginDetails.loginId,
                modifiedBy: loginDetails.loginId,
            })
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async segmentList(req) {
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
                Segment.find(filter).sort(descendingOrder).skip(currentPage * itemsPerPage).limit(itemsPerPage).lean(),
                Segment.countDocuments(filter).lean()
            ]);
            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return { data: fetchQuery, totalPage };
        } catch (e) {
            throw e;
        }
    }

    async editSegment(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                isActive: true,
                _id: req.segmentId
            };

            const update = {
                segmentName: req.segmentName,
                modifiedBy: loginDetails.loginId,
                modifiedDate: new Date(),
            }

            const options = { new: true };
            const updatedQuery = await Segment.findByIdAndUpdate(filter, update, options);
            return updatedQuery;
        } catch (e) {
            throw e;
        }
    }


    async removeSegment(req){
        try {
            const loginDetails = httpContext.get('loginDetails')
            const filter = {
                isActive:true,
                _id:req.segmentId
            };
            
            const update = {
                isActive:false,
                modifiedDate:new Date(),
                modifiedBy:loginDetails.loginId,
            };

            const options = {new:true};
            const removeSegmentQuery = await Segment.findByIdAndUpdate(filter, update, options);
            return removeSegmentQuery;
        } catch (e) {
           throw e; 
        }
    }


    async particularSegments (req){
        try {
            const loginDetails = loginDetails.get('loginDetails')
            const filter = {
                isActive:true,
                _id:req.segmentId,
            }
            const update= {
                isActive:false,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId,
            }
            const options = {new:true};
            const particularSegmentsQuery  = await Segment.findByIdAndUpdate(filter, update, options);
            return particularSegmentsQuery;
        } catch (e) {
            throw e;
        }
    }


  

  



}


module.exports = SegmentRepository;