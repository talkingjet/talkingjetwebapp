const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const PageSectionSchema = new Schema({
    idTitle: {type: String},
    title: {type: String},
    subtitle: {type: String},
    text: [{ type: String }],
    imgBg: {type: String},
    imgBg_publicId: {type: String},
    img: [
        { 
           img:  {type: String},
           public_id: {type: String},
        }
    ],
    boxes: [{
        icon: String,
        title: String,
        text: String,
        bt: String,
        link: String
    }],
    info: [{ type: String }],
})



module.exports = mongoose.model('PageSection', PageSectionSchema);