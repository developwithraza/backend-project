"use strict";
const  XLSX = require("xlsx");
const path = require('path');
const fs = require('fs');

module.exports.generateQuotationNumber = () => {
    const prefix = "QTN";
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000); // Generates a 4-digit random number
    return `${prefix}-${year}-${randomNum}`;
};


module.exports.generateInvoiceNumber = () => {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
    const randomPart = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    return `INV-${datePart}-${randomPart}`;
};



module.exports.generateUniqueQueryId = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString(); // 10-digit number as string
}



module.exports.exportExcelGenerateUrl = async (excelColumneName, dataForExcel, excelSheetName, filePath, keysToExtract, generateFileName, folderName) => {
    try {
        console.log("dataForEXCEL", dataForExcel);
        const exportExcel = (data, workSheetColumnNames, workSheetName, filePath) => {
            const workBook = XLSX.utils.book_new();
            const workSheetData = [
                workSheetColumnNames,
                ...data
            ];
            const workSheet = XLSX.utils.aoa_to_sheet(workSheetData);
            XLSX.utils.book_append_sheet(workBook, workSheet, workSheetName);
            XLSX.writeFile(workBook, path.resolve(filePath));
        }

        const data = dataForExcel.map(order => {
            return keysToExtract.map(key => order[key]); 
        });
        exportExcel(data, excelColumneName, excelSheetName, filePath);
        // const excelUrl = `${process.env.IMAGE_SERVER}/${folderName}/${generateFileName}`;
        const excelUrl = `${process.env.IMAGE_SERVER}/excel-reports/${generateFileName}`;
        console.log("excelUrl", excelUrl);
        return excelUrl;
    } catch (e) {
        throw e;
    }
}




module.exports.timeInAMPM = (date) => {
    if (!date) return null;
    const d = new Date(date);
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    hours = hours ? hours : 12; // hour '0' should be '12'
    const mins = minutes < 10 ? "0" + minutes : minutes;

    return `${hours}:${mins} ${ampm}`;
};

module.exports.calculateTotalHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const inTime = new Date(checkIn);
    const outTime = new Date(checkOut);

    const diffMs = outTime - inTime; // milliseconds
    const diffHrs = diffMs / (1000 * 60 * 60); // convert to hours

    return parseFloat(diffHrs.toFixed(2));
};


module.exports.getDateYYYYMMDD = (date = new Date()) => {
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = (`0${d.getMonth() + 1}`).slice(-2);
    const dd = (`0${d.getDate()}`).slice(-2);
    return `${yyyy}-${mm}-${dd}`;
};


