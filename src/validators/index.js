const { validateNewSubCategory } = require("./subCategory.validator");

module.exports = {
    adminProfileValidator : require("./adminProfile.validator"),
    employeeProfileValidator: require("./employeeProfile.validator"),
    roleValidator: require("./role.validator"),
    categoryValidator: require("./category.validator"),
    subCategoryValidator: require("./subCategory.validator"),
    brandValidator : require("./brand.validator"),
    productValidator: require("./product.validator"),
    batchValidator: require("./batch.validator"),
    wareHouseValidator: require("./warehouse.validator"),
    supplierValidator: require("./supplier.validator"),
    inventoryManageValidator: require("./inventoryManage.validator"),
    leadValidator: require("./lead.validator"),
    segmentValidator: require("./segment.validator"),
    customTagValidator: require("./customTag.validator"),
    clientLeadValidator: require("./clientLead.validator"),
    orderValidator: require("./order.validator"),
    generalSettingValidator: require("./generalSetting.validator"),
    quotationValidator: require("./quotation.validator"),
    invoiceDataValidator: require('./invoiceData.validator'),
    unitValidator: require('./unit.validator'),
}