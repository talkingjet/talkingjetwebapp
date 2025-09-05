const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const AnnouncementsSchema = new Schema({
    for: {type: String},
    text: {type: String},
    createdAt: {type: Date, default: Date.now,},
})


module.exports = mongoose.model('Announcement', AnnouncementsSchema);