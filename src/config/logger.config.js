"use strict"
const winston = require("winston");
const path = require("path");



const allowedTransports = [];


//log transport in console.
allowedTransports.push(
    new winston.transports.Console({

        //overwrite the default formating for this transport.
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.timestamp({
                format: "YYYY-MM-DD HH:mm:ss"
            }),
            winston.format.printf((log) => `${log.timestamp} [${log.level}]:${log.message}`)
        )
    })
)

const logDirectory = path.join(__dirname, "../../logs");
//log transport in file
allowedTransports.push(
    new winston.transports.File({
        filename: path.join(logDirectory, "error.log"),
        level: "error"
        //if want a file formate different then we can add here like console did
    })
)
allowedTransports.push(
    new winston.transports.File({
        filename: path.join(logDirectory, "info.log"),
        level: "info",
        format: winston.format.combine(
            winston.format((log)=>(log.level === "info" ? log: false))()
        )
        //if want a file formate different then we can add here like console did
    })
)

//based on application default formating created.
const logger = winston.createLogger({
    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss"
        }),
        winston.format.printf((log) => `${log.timestamp} [${log.level.toUpperCase()}]:${log.message}`)
    ),
    transports: allowedTransports
});


/* where higher severity levels include lower ones unless explicitly restricted.
 silly (lowest severity)
 debug
 verbose
 http
 info
 warn
 error (highest severity)
 */





module.exports = logger;


