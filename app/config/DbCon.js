const mongoose = require('mongoose');

const Connection=async()=>{
    try{
        const con=await mongoose.connect(process.env.MONGO_URL);
        if(con)
        {
          console.log(`Database is connected`);
        }      
    }
    catch(err){
        console.log('Database is not connected');
    }
}
module.exports=Connection