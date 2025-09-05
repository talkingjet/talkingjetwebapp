const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const StatisticsSchema = new Schema({
    title: {type: String },
    amount: {type: Number},
    info_collection: {type: Array },
})



module.exports = mongoose.model('Statistics', StatisticsSchema);