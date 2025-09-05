const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const BlogSchema = new Schema({
    title: {type: String},
    sections: {type: Array}, // [{type: 0, img: "", article: ""}] array with section objects
    createdAt: {type: Date, default: Date.now,},
})

const BlogSchema2 = new Schema({
    title: {type: String},
    summary: {type: String},
    imgMain: {type: String},
    imgMain_publicId: {type: String},
    sections: [{
        type: { type: String },
        img: { type: String },
        img_publicId: { type: String },
        bold: { type: String },
        text: { type: String }
    }],
    //sections: {type: Array}, [{type: 0, img: "", img_publicId: "", bold: "",  text: ""}] array with section objects
    createdAt: {type: Date, default: Date.now,},
})

module.exports = mongoose.model('Blog', BlogSchema2);