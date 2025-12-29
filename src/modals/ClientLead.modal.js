const mongoose = require("mongoose");
const { dbStatus, quotationStatus } = require("../utils/constants");


const clientLead = new mongoose.Schema({
    leadId: {
        type: mongoose.Types.ObjectId,
        ref: "crm_lead",
        required: [true, "leadId can not be empty"]
    },
    clientLeadTitle: {
        type: String,
        trim: true,
        required: [true, "clientLeadTitle can not be empty"]
    },
    clientLeadDescription: {
        type: String,
        trim: true,
        default: "",
    },
    companyName: {
        type: String,
        trim: true,
    },
    expectedClosedDate: {
        type: String,
        default: 'N/A'
    },
    addedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: () => new Date()
    },
    modifiedDate: {
        type: Date,
        required: [true, "addedDate can not be empty"],
        default: () => new Date()
    },
    status: {
        type: String,
        enum: [quotationStatus.inquiry, quotationStatus.negotiation, quotationStatus.win, quotationStatus.lost],
        required: [true, "status can not be empty"],
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    // IndiaMart Specific Fields
    queryType: {
        type: String,
        trim: true,
        default: ""
    },
    queryTime: {
        type: Date,
        default: null
    },
    uniqueQueryId: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "uniqueQueryId is required"]
    },
    senderName: {
        type: String,
        trim: true,
        default: ""
    },
    senderMobile: {
        type: String,
        trim: true,
        default: ""
    },
    senderEmail: {
        type: String,
        trim: true,
        default: ""
    },
    subject: {
        type: String,
        trim: true,
        default: ""
    },
    senderAddress: {
        type: String,
        trim: true,
        default: ""
    },
    senderCity: {
        type: String,
        trim: true,
        default: ""
    },
    senderState: {
        type: String,
        trim: true,
        default: ""
    },
    queryMessage: {
        type: String,
        trim: true,
        default: ""
    },
    senderCompany: {
        type: String,
        trim: true,
        default: ""
    },
    customTagNameId: {
        type: [mongoose.Types.ObjectId], ref: "crm_custom_tags",
        default: []
    },
    followUps: {
        type: [
            {
                isCallConnected: {
                    type: Boolean,
                    default: false
                },
                followUpDate: {
                    type: Date,
                },
                remarks: {
                    type: String,
                    trim: true,
                    default: ""
                }
            }
        ],
        default: []
    },
    modifiedBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
    },
    addedLeadBy: {
        type: mongoose.Types.ObjectId,
        ref: "crm_admin_profile",
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "crm_admin_profile", default: null },
    isAssigned: { type: Boolean, default: false },
})

const ClientLead = mongoose.model("crm_client_lead", clientLead);

module.exports = ClientLead;
