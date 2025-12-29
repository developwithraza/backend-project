"use strict"
const express = require("express");
const bodyParser = require("body-parser");
const fileUpload = require("express-fileupload");
const httpContext = require("express-http-context");

const { PORT } = require("./config/server.config");
require("./config/db.config");
const adminRoutes = require("./routes/admin.routes");
const employeeRoutes = require("./routes/employee.routes");
const errorHandler = require("./utils/errorHandler");
const { publicFolder } = require("./utils/constants");
const path = require('path');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));
//allow json and multipart-form data
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());

//allow to use Static Files and login information
app.use(httpContext.middleware);
app.use(express.static(publicFolder));

//Enable CORS for HTTP
app.use((req, resp, next) => {
    resp.header("Access-Control-Allow-Origin", "*");
    resp.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    resp.header("Access-Control-Allow-Headers", "Origin, X-Requested-With,Authorization,Content-Type,Accept,bkd_api_key");
    next();
});

app.use("/api/admin", adminRoutes);
app.use("/api/employee", employeeRoutes);

app.get("/", (req, resp) => {
    resp.status(200).send("Welcome to Crm Backend");
})


app.use(errorHandler);
app.listen(PORT, async () => {
    try {
        console.log(`Server Listen At Port : ${PORT}`);
    } catch (e) {
        console.log("Error During Listen Port", e);
    }
})