const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const ProductCourse = new Schema({
    author: {type: Array},
    title: {type: String},
    summary: {type: String},
    videos: {type: Array},
    downloads: {type: Array},
    materials: [
        {
            title: {type: String},
            link: {type: String},
            publicId: {type: String},
        }
    ],
    imgMain: {type: String},
    imgMain_publicId: {type: String},
    img: {type: Array}, 
    text: {type: Array}, // ["",] array with paragraphs
    price: {type: String},
    priceId: {type: String},
    productId: {type: String},
    stripeConnect: {type: Array}, 
    createdAt: {type: Date, default: Date.now,},
})



module.exports = mongoose.model('ProductCourse', ProductCourse);