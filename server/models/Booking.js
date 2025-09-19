const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const BookingSchema = new Schema({
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    //dateTime: {type: Date},
    topic: {type: String},
    dm: {type: Array}, //[["c", "dm"], ["m", "dm"],]
    rate: {type: Array}, //[client, mentor]
    callLink: {type: String},
    status: {type: Array},
    //Google evet
    googleEventId: String,
    meetLink: String,
    startTime: Date,
    endTime: Date,
    //Joined
    joinedC: Date,
    joinedM: Date,
    //
    createdAt: {type: Date, default: Date.now,},
})


module.exports = mongoose.model('Booking', BookingSchema);



const bookingStatus = {
    0: "Booked",
    1: "Accepted",
    2: "Canceled",
    3: "Finished",
}