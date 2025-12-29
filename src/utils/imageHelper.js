const path = require("path");
const fs = require("fs");
const BadRequestError = require("../errors/badRequest.error");
const { allowedImageExt, publicFolder } = require("./constants");

module.exports.isImageCorrectFormat = (productImages, resp) => {
    let boolValue;
    const isArray = Array.isArray(productImages);
    if (isArray) {
        boolValue = productImages.every(productImage =>
            allowedImageExt.includes(path.extname(productImage.name).toLowerCase())
        );
    } else {
        const fileExtension = path.extname(productImages.name).toLowerCase();
        boolValue = allowedImageExt.includes(fileExtension);
    }
    if (!boolValue) {
        throw new BadRequestError("All Product Image Either In Jpg or Png");
    }
}


module.exports.uploadMultipleImage = async (multipleImage, folderName, resp) => {
    try {
        let directoryPath = path.join(publicFolder, folderName);
        if (!fs.existsSync(directoryPath)) {
            fs.mkdirSync(directoryPath, { recursive: true });
        }
        const allFilePath = await Promise.all(multipleImage.map(async (item, index) => {
            const inputFile = item;
            const fileExtension = path.extname(item.name).toLowerCase();
            const generateFileName = `${Date.now()}${index}${fileExtension}`;
            const dbFilePath = path.join(folderName, generateFileName);
            const storeFilePath = path.join(publicFolder, dbFilePath);
            await inputFile.mv(storeFilePath);
            return dbFilePath;
        }));
        return allFilePath;
    } catch (e) {
        throw e;
    }
}

module.exports.uploadSingleImage = async (singleImage, folderName) => {
    try {
      
        
        const directoryPath = path.join(publicFolder, folderName);
        if (!fs.existsSync(directoryPath)) {
            fs.mkdirSync(directoryPath, { recursive: true });
        }

        // Generate filename
        const fileExtension = path.extname(singleImage.name).toLowerCase();
        const generateFileName = `${Date.now()}${fileExtension}`;
        const dbFilePath = path.join(folderName, generateFileName);
        const storeFilePath = path.join(publicFolder, dbFilePath);

        // Save file to the server
        await singleImage.mv(storeFilePath);

        // Return relative path to store in DB
        return dbFilePath;
    } catch (e) {
        throw e;
    }
};

