const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const DmAdminSchema = new Schema({
    dms: [
        {
            type: {type: String},
            dm: {type: String},
            createdAt: {type: Date, default: Date.now,},
        }
    ],
})


module.exports = mongoose.model('DmAdmin', DmAdminSchema);