const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const MentorSchema = new Schema({
//Persona
    password: {type: String},
    passToken: {
        resetToken: {type: String},
        resetTokenExpiry: {type: Date}
    },
    username: {type: Array}, //[username, usernumber]
    fname: {type: String},
    lname: {type: String},
    imgP: {type: String},
    img: {type: Array},
    birthD: {type: Date},
    description: {type: String},
    description2: {type: String},
    qa: {type: Object}, //array with arrays for multiple qa
    sensitiveDoc: [
        {
            title: {type: String},
            img: {type: String},
            img_publicId: {type: String},
        }
    ],
    rate: {type: Number, default: 0},
    ratetotal: {type: Number, default: 0},
//Contact info
    dmAdmin: {type: String,},
    email: {type: String, required: true}, // unique: true,
    emailToken: {type: String,},
    phone: {type: String,},
    location: {type: Array},
    language: {type: Array},
//Google OAuth
    isVerified: { type: Boolean, default: false },
    googleId: String, // for OAuth
//Sessions
    level: {type: Array, default: [0, 0, 0]},
    stripeAccountId: String,
    stripe: {
        active: { type: Boolean, default: false },
        eur: String,
        product: String,
        price: String
    },
    rating: {type: Array},
    topics: {
        main: {type: Array},
        others: {type: Array}
    },
    timeTable: {type: Array},
    bookings: {type: Array}, //[ _id]
    bookingHistory: {type: Array}, //[ _id]
//User
    userid: {type: String},
//Dev
    additionalInfo: {type: Array},
    comments: {type: Array},
    createdAt: {type: Date, default: Date.now,},
    active: {type: Array}, //[status, date]
})

module.exports = mongoose.model('Mentor', MentorSchema);

const activeStatus = {
    0: "New registered account awaiting approval from Admin",
    1: "Active user",
    900: "Account is restricted. The well-being questionnaire (QA) was saved with all the worst options checked.",
    901: "Restricted from Admin",
    1000: "Deleted account"
}

const levelIndexes = {
    0: "Mentor level (0-Mentor, 1-Advanced, 2-Professional)",
    1: "Advanced mentor progress (0-no progress, 11-upgraded and onboarded in Stripe)",
    2: "Profesional mentor progress (0 - no progress, 22 - sent request to admin, 23 - admin accepted, 24 - onboarded in Stripe)"
}