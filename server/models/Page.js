const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const PageSchema = new Schema({
    title: {type: String},
    section: {
        one: { type: String },
        two: { type: String },
        three: { type: String },
        four: { type: String },
        five: { type: String },
        six: { type: String },
        seven: { type: String },
        eight: { type: String },
        nine: { type: String },
        ten: { type: String }
    },
    //Sub information
    sub: {type: Object},
})



module.exports = mongoose.model('Page', PageSchema);