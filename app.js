require('dotenv').config()
const express=require('express')

const Con=require('./app/config/DbCon')
Con()




const app=express()

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use("/uploads",express.static('uploads'))
const userRouter=require('./app/router/userRoutes')
app.use('/api/user',userRouter)

const categoryRouter=require('./app/router/categoryRoutes')
app.use('/api/category',categoryRouter)

const postRouter=require('./app/router/postRoutes')
app.use('/api/post',postRouter)




const PORT=3001;
app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`);
})