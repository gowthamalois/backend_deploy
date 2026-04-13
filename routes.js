import express from "express"
import { userModel, productModel, orderModel } from "./schems.js";
import jwt from "jsonwebtoken";
import userMiddleware from "./middleware.js";

const userRoute = express.Router();

userRoute.get("/login",async(req,res)=>{
    const {email} = req.body;
    const user = await userModel.findOne({email:email});
    if(!user){
        return res.status(400).send({
            message:"user not found"
        })
    }
    const token = jwt.sign({id:user._id},"secretKey",{expiresIn:"1h"})
    return res.status(200).send({
        message:"user logged in successfully",
        token:token
    })
})

userRoute.get("/protectedRoute",userMiddleware,(req,res)=>{
    return res.status(200).send("protected route");
})

// Aggregation Example: Average salary per department
userRoute.get("/stats", async (req, res) => {
    try {
        const stats = await userModel.aggregate([
            {
                $group: {
                    _id: "$department",
                    averageSalary: { $avg: "$salary" },
                    userCount: { $sum: 1 }
                }
            },
            { $sort: { averageSalary: -1 } }
        ]);
        return res.status(200).json(stats);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

userRoute.get("/tokenVerify",(req,res)=>{
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return res.status(400).send("token is required")
    }
    
    // Handle "Bearer <token>" or just "<token>"
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

    try {
        const decodedToken = jwt.verify(token,"secretKey");
        return res.status(200).send(decodedToken);
    } catch (err) {
        return res.status(401).send({
            message: "Invalid or expired token",
            error: err.message
        });
    }
})

userRoute.post("/",async(req,res)=>{
    const {name,email,age} = req.body;
    if(!email){
        return res.status(400).json({message:"email is required"})
    }
    const user = await userModel.findOne({email:email})
    if(user){
        return res.status(400).json({message:"user already exists"})
    }
    const newUser = new userModel({name,email,age})
    await newUser.save()
    return res.status(200).json({message:"user created successfully"})
})

userRoute.get("/age/:age",async(req,res)=>{
    const {age} = req.params;   
    const user = await userModel.find({age:age});
    if(user.length==0){
        return res.status(400).send("user Not Found");
    }
    return res.status(200).send(user);
})

userRoute.put("/:id",async(req,res)=>{
    const {id} = req.params;
    const {name,email,age} = req.body;
    const user = await userModel.findByIdAndUpdate(id,{name,email,age},{new:true});
    return res.status(200).json({message:"user updated successfully"})
})

userRoute.delete("/:id",async(req,res)=>{
    const {id} = req.params;
    const user = await userModel.findByIdAndDelete(id);
    return res.status(200).json({message:"user deleted successfully"})
})

userRoute.get("/id/:id",async(req,res)=>{
    const {id} = req.params;
    const user = await userModel.findById(id);
    if(!user){
        return res.status(400).send("user Not Found");
    }
    return res.status(200).send(user);
})

userRoute.get("/users",async(req,res)=>{
    const {salary} = req.body;
    const user = await userModel.find({salary:{$gt:salary}}).select("name email"); 
    return res.status(200).send(user);
})

userRoute.get("/users",async(req,res)=>{
    const {salary} = req.body;
    const user = await userModel.find({salary:{$gt:salary}}).select("name email"); 
    return res.status(200).send(user);
})
userRoute.get("/totalRevenu",async(req,res)=>{
    const totalRevenu = await orderModel.aggregate([
        {
            $match:{status:"complete"}
        },
        {
            $group:{
                _id:null,
                totalRevenu:{$sum:"$totalAmount"}
            }
        }
    ])

    const totalOrderByUser = await orderModel.aggregate([
        {
            $group:{
                _id:"$userId",
                totalOrders:{$sum:1}
            }
        }
    ])

    const ordersDetails = await orderModel.aggregate([
        {
            $lookup:{
                from:"users",
                localField:"userId",
                foreignField:"_id",
                as :"userDetails"
            }
        },
        {
            $unwind:"$userDetails"
        }
    ])
    const productDetails = await orderModel.aggregate([
        {
            $lookup:{
                from:"products",
                localfeild:"products.productId",
                foreignField:"_id",
                as:"productDetails"
            }
        },
        {
            $unwind:"$productDetails"
        },
        {
            $group:{
                _id:"$userDetails._id",
                name:{$first:"$userDetails.name"},
                totalOrders:{$sum:1},
                totalAmount:{$sum:"$totalAmount"}
            }
        }
    ])
    const top3users = await userModel.aggregate([
        {
            $lookup:{
                from:"orders",
                localFeild:"_id",
                foreignField:"userId",
                as:"userDetails"
            }
        },
        {
            $unwind:"$userDetails"
        },
        {
            $group:{
                _id:"$userDetails._id",
                name:{$first:"$userDetails.name"},
                totalOrders:{$sum:1},
                totalAmount:{$sum:"$totalAmount"}
            }
        },
        {
            $sort:{
                totalAmount:-1
            }
        },
        {
            $limit:3
        }
    ])

    const productStock5 = await productModel.aggregate([
        {
            $match:{
                stock:{$lt:5}
            }
        },
        {
            $project:{
                name:1,
                stock:1
            }
        }
    ])

    const usersandproductsDetails = await orderModel.aggregate([
        {
            $lookup:{
                from:"users",
                localFeild:"userId",
                foreignField:"_id",
                as : "userDetails"
            }
        },
        {
            $lookup:{
                from:"products",
                localField:"products.productId",
                foreignField:"_id",
                as : "productDetails"
            }
        },
        {
            $unwind:"$userDetails"
        },
        {
            $unwind:"$productDetails"
        },
        {
            $group:{
                _id:"$userDetails._id",
                name:{$first:"$userDetails.name"},
                totalOrders:{$sum:1},
                totalAmount:{$sum:"$totalAmount"},
                productDetails:{$push:"$productDetails"}
            }
        }
    ])

    const top2Products = await orderModel.aggregate([
    {
        $lookup:{
            from:"products",
            localField:"products.productId",
            foreignField:"_id",
            as:"productDetails"
        }
    },
    {
        $unwind:"$productDetails"
    },
    {
        $group:{
            _id:"$productDetails._id",
            name:{$first:"$productDetails.name"},
            totalOrders:{$sum:1},
            totalAmount:{$sum:{$multiply:["$productDetails.price","$products.quantity"]}}
        }
    },
    {
        $sort:{
            totalAmount:-1
        }
    },
    {
        $limit:2
    }
    ])
    const countOrderByUser = await orderModel.aggregate([

        {
            $lookup:{
                from:"users",
                localField:"userId",
                foreignField:"_id",
                as :"userDetails"
        }
    },
    {
        $unwind:"$userDetails"
    },
    {
        $group:{
            _id:"$userDetails._id",
            name:{$first:"$userDetails.name"},
            totalOrders:{$sum:1},
            totalSum:{$sum:"$totalAmount"}
        }
    },
    {
        $match:{
            totalSum:{$gt:5000},
            totalOrders:{$gt:3}
        }
    },
{
    $project:{
        name:1,
        totalOrders:1,
        totalSum:1
    }
}
    ])
    return res.status(200).send(totalRevenu);
})

export default userRoute
