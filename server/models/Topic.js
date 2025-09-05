const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const TopicSchema = new Schema({
    title: {type: String},
    findTitle: {type: String},
    mentorId: {type: Array},
    additionalInfo: {type: Object},
    createdAt: {type: Date, default: Date.now,},
})


module.exports = mongoose.model('Topic', TopicSchema);