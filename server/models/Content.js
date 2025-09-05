const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const ContentSchema = new Schema({
    index: {type: Object},
    services: {type: Object},
    selfHelpHub: {type: Object},
    becomeMento: {type: Object},
    aboutUs: {type: Object},
    selfHelpHub: {type: Object},
    privacyPolicy: {type: Object},
    cookiePolicy: {type: Object},
    termsOfUse: {type: Object},
})



module.exports = mongoose.model('Content', ContentSchema);