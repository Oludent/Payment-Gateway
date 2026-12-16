const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI


  mongoose.connect(URI)
.then(()=>{
    console.log(`Connection to MONGO_DB database is successful`)
})
.catch((error)=>{
    console.log(`Connection to MONGO_DB database failed`, error.message)
})

