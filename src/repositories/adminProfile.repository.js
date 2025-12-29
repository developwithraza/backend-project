const { AdminProfile, Role, LogInActivity } = require("../modals");
const httpContext = require("express-http-context");
const mongoose = require('mongoose');
const { defaultPagination, dbStatus } = require("../utils/constants");
const BadRequestError = require("../errors/badRequest.error");
const commonHelper = require('../utils/commonHelper');
class AdminProfileRepository {



    async saveLoginTime() {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const today = commonHelper.getDateYYYYMMDD();
            const currentTime = new Date();

            const existing = await LogInActivity.findOne({
                adminId: loginDetails.loginId,
                date: today,
            });

            if (existing) {
                return existing;
            }

            const newLogin = await LogInActivity.create({
                adminId: loginDetails.loginId,
                loginTime: currentTime,
                date: today
            });

            return newLogin;
        } catch (e) {
            throw e;
        }
    }



    async logout() {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const today = commonHelper.getDateYYYYMMDD();

            const existingLogin = await LogInActivity.findOne({
                adminId: loginDetails.loginId,
                date: today,
            });

            if (!existingLogin) {
                throw new Error('Login record not found.');
            }

            const logoutTime = new Date();
            const loginTime = new Date(existingLogin.loginTime);

            const update = {
                logoutTime: logoutTime,
            };

            const options = { new: true };

            const logOutQuery = await LogInActivity.findByIdAndUpdate(existingLogin._id, update, options);
            return logOutQuery;
        } catch (e) {
            throw e;
        }
    }



    async getMyMonthlySummary(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');

            const filter = {
                adminId: new mongoose.Types.ObjectId(loginDetails.loginId),
            }

            const currentPage = +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = { _id: -1 };



            const aggregationPipeline = [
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
                        from: "crm_admin_profiles",
                        localField: "adminId",
                        foreignField: "_id",
                        as: "adminProfile"
                    }
                },
                {
                    $unwind: {
                        path: "$adminProfile",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        loginTime: 1,
                        logoutTime: 1,
                        workingHours: 1,
                        date: 1,
                        fullName: "$adminProfile.fullName"
                    }
                }
            ]

            if (req.searchData) {
                aggregationPipeline.push({
                    $match: {
                        fullName: { $regex: req.searchData, $options: "i" }
                    }
                });
            }
            const [fetchQuery, totalDocuments] = await Promise.all([
                LogInActivity.aggregate(aggregationPipeline),
                LogInActivity.find(filter).countDocuments(filter).lean()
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


    async isEmailExist(email) {
        try {
            const filter = {
                email: email,
                isActive: true
            }
            const existQuery = await AdminProfile.exists(filter).lean();
            return existQuery;
        } catch (e) {
            throw e;
        }
    }

    async newRegisteration(req) {
        try {
            const insertQuery = await AdminProfile.create({
                fullName: req.fullName,
                email: req.email,
                type: req.type,
                password: req.password,
                roleId: req.roleId
            });
            return insertQuery;
        } catch (e) {
            throw e;
        }
    }

    async getAdminProfileViaEmail(email) {
        try {
            const filter = {
                email: email,
                isActive: true
            }
            const fetchQuery = await AdminProfile.findOne(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }


    async getAdminProfileViaId(adminId) {
        try {
            const filter = {
                _id: adminId
            }
            const fetchQuery = await AdminProfile.findById(filter).lean();
            return fetchQuery;
        } catch (e) {
            throw e;
        }
    }

    async updateToken(adminId, accessToken) {
        try {
            const filter = {
                _id: adminId
            }
            const update = {
                accessToken: accessToken,
                modifiedDate: new Date()
            }
            const options = {
                new: true
            }
            const updateQuery = await AdminProfile.findByIdAndUpdate(filter, update, options).lean();
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }

   
    async getProfile() {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: new mongoose.Types.ObjectId(loginDetails.loginId)
            };

            const getProfileQuery = await AdminProfile.aggregate([
                { $match: filter },
                {
                    $lookup: {
                        from: 'crm_roles',
                        localField: 'roleId',
                        foreignField: '_id',
                        as: 'roleData'
                    }
                },
                {
                    $unwind: {
                        path: '$roleData',
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        fullName: 1,
                        email: 1,
                        roleName: {
                            $cond: {
                                if: { $ifNull: ['$roleData.role', false] },
                                then: '$roleData.role',
                                else: 'ADMIN'
                            }
                        },
                        permissions: {
                            $ifNull: ['$roleData.permissions', []]
                        }
                    }
                }
            ]);

            return getProfileQuery[0] || null;

        } catch (e) {
            throw e;
        }
    }




    async getRoleById(roleId) {
        try {
            const getRoleQuery = await Role.findById(roleId);
            return getRoleQuery;
        } catch (e) {
            throw e;
        }
    }


    async listAdminProfile(req) {
        try {
            const filter = { isActive: true };
            const currentPage = req.currentPage && +req.currentPage - 1 || defaultPagination.currentPage;
            const itemsPerPage = +req.itemsPerPage || defaultPagination.itemsPerPage;
            const descendingOrder = { _id: -1 };

            if (req.searchData) {
                filter.$or = [
                    { fullName: { $regex: req.fullName, $options: "i" } },
                    { roleName: { $regex: req.roleName, $options: "i" } }
                ]
            }


            const [fetchQuery, totalDocuments] = await Promise.all([
                AdminProfile.aggregate([
                    { $match: filter },
                    {
                        $lookup: {
                            from: 'crm_roles',
                            localField: 'roleId',
                            foreignField: '_id',
                            as: 'roleData'
                        }
                    },
                    { $unwind: "$roleData" },
                    {
                        $project: {
                            fullName: 1,
                            email: 1,
                            password: 1,
                            status: 1,
                            roleName: "$roleData.role",
                            roleId: "$roleData._id",
                            addedDate: 1,
                        }
                    },
                    { $sort: descendingOrder },
                    { $skip: currentPage * itemsPerPage },
                    { $limit: itemsPerPage }
                ]),
                AdminProfile.countDocuments(filter)
            ]);

            const totalPage = Math.ceil(totalDocuments / itemsPerPage);
            return {
                data: fetchQuery,
                totalPage
            };
        } catch (e) {
            throw e;
        }
    };



    async adminRoleStatus(req) {
        try {
            const loginDetails = httpContext.get('loginDetails');
            const filter = {
                _id: req.userId
            };
            const role = await AdminProfile.findById(req.userId);
            const roleDetails = await Role.findById(role.roleId);
            if (roleDetails.role === 'SalesManagement' && role.status === dbStatus.active) {
                throw new BadRequestError('Cannot deactivate Sales Management role');
            }
            const newStatus = role.status === dbStatus.active ? dbStatus.inactive : dbStatus.active;
            const update = {
                status: newStatus,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };
            const options = { new: true };
            const updateQuery = await AdminProfile.findByIdAndUpdate(filter, update, options);
            return updateQuery;
        } catch (e) {
            throw e;
        }
    }


    async editListAdminProfile(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const filter = {
                _id: req.adminId,
            }

            const update = {
                fullName: req.fullName,
                password: req.password,
                roleId: req.roleId,
                modifiedDate: new Date(),
                modifiedBy: loginDetails.loginId
            };

            const options = { new: true };

            const query = await AdminProfile.findByIdAndUpdate(filter, update, options);

            return query;
        } catch (e) {
            throw e;
        }
    }



    async deleteAdminProfile(req) {
        try {
            const filter = {
                isActive: true,
                _id: req.adminId
            };

            const deleteAdminProfileQuery = await AdminProfile.findByIdAndDelete(filter);
            return deleteAdminProfileQuery;
        } catch (err) {
            throw err;
        }
    }

}


module.exports = AdminProfileRepository;