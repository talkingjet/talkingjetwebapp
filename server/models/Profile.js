const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const ProfileSchema = new Schema({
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
    imgP_publicId: {type: String},
    img: {type: Array},
    birthD: {type: Date},
    description: {type: String},
    qa: {type: Object}, //array with arrays for multiple qa
    rate: {type: Number, default: 0},
    ratetotal: {type: Number, default: 0},
//Contact info
    dmAdmin: {type: String,},
    email: {type: String, required: true}, // unique: true,
    emailToken: {type: String,},
    phone: {type: String,},
    location: {type: Array},
    language: {type: String},
//Google OAuth
    isVerified: { type: Boolean, default: false },
    googleId: String, // for OAuth
    accessToken: String,
    refreshToken: String,
//Purchased products:
    purchased: {
        courses: {type: Array},
        videos: {type: Array},
    }, // Object with arrays: purchased videos, purchased courses {video:[], courses:[]}
//Sessions
    timeTable: {type: Array},
    bookingCredits: {type: Array},
    bookings: {type: Array},
    subscription: {type: Array}, //[start]
    payments: {type: Array}, //history [ [title, date], [] ]
//Stripe
    stripeCustomerId: String,
    subscriptionId: String,
    subscriptionStart: Date,
    subscriptionEnd: Date,    
//Mentor
    mentorid: {type: String},
//Dev
    additionalInfo: {type: Array},
    comments: {type: Array},
    createdAt: {type: Date, default: Date.now,},
    active: {type: Array},
})

module.exports = mongoose.model('Profile', ProfileSchema);


const activeStatus = {
    0: "Profile neads Sign up step 2",
    1: "Profile is active",
    901: "Restricted from Admin",
    1000: "Deleted account",
}