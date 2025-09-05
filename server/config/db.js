const mongoose = require('mongoose')
const connectDB  = async () => {
    try {
        mongoose.set('strictQuery', false);
        const connec = await mongoose.connect(process.env.MONGODB_URI);
        /* console.log(`Database connected: ${connec.connection.host}`) */
        console.log("DB connected")
    }catch (error) {
        console.log(`MongoDB error: ${error}`)
    }
}

module.exports = connectDB;