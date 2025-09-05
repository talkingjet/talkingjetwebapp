const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const ShopSchema = new Schema({
    title: {type: String},
    summary: {type: String},
    img: {type: Array}, 
    text: {type: Array}, // ["",] array with paragraphs
    createdAt: {type: Date, default: Date.now,},
})



module.exports = mongoose.model('Shop', ShopSchema);