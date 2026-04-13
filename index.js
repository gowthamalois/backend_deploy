import express from "express";
import cors from "cors";
import mongoose  from "mongoose";
import http from "http";
import userRoute from "./routes.js";
const app = express()
app.use(express.json());
app.use(cors());
const server = http.createServer(app);
app.use("/users",userRoute)
app.get("/check",(req,res)=>{
    res.send("server is running")
})
mongoose.connect("mongodb+srv://gouthamvenkatesh21_db_user:Goutham21@test.kxwfdfe.mongodb.net/").then((res)=>{
    server.listen(3000,()=>{
        console.log("server is running on port 3000")
    })
}).catch((err)=>{
    console.log(err)
})
