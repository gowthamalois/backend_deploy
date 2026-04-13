import mongoose from "mongoose";
import { userModel, productModel, orderModel } from "./schems.js";

const users = [
    { name: "Alice", email: "alice@example.com", age: 25, department: "Engineering", salary: 75000, status: "active" },
    { name: "Bob", email: "bob@example.com", age: 30, department: "Marketing", salary: 60000, status: "active" },
    { name: "Charlie", email: "charlie@example.com", age: 35, department: "Engineering", salary: 90000, status: "inactive" },
    { name: "David", email: "david@example.com", age: 28, department: "HR", salary: 55000, status: "active" }
];

const products = [
    { name: "Laptop", category: "Electronics", price: 1200, stock: 50 },
    { name: "Mouse", category: "Electronics", price: 25, stock: 200 },
    { name: "Chair", category: "Furniture", price: 150, stock: 30 },
    { name: "Desk", category: "Furniture", price: 300, stock: 15 }
];

async function seedDB() {
    try {
        await mongoose.connect("mongodb://localhost:27017/test");
        console.log("Connected to MongoDB for seeding...");
        
        // Clear collections
        await userModel.deleteMany({});
        await productModel.deleteMany({});
        await orderModel.deleteMany({});
        console.log("Cleared existing data.");

        // Insert Users and Products
        const createdUsers = await userModel.insertMany(users);
        const createdProducts = await productModel.insertMany(products);
        console.log("Inserted Users and Products.");

        // Create some sample orders
        const orders = [
            {
                userId: createdUsers[0]._id,
                products: [{ productId: createdProducts[0]._id, quantity: 1 }],
                totalAmount: createdProducts[0].price,
                status: "completed"
            },
            {
                userId: createdUsers[1]._id,
                products: [
                    { productId: createdProducts[1]._id, quantity: 2 },
                    { productId: createdProducts[2]._id, quantity: 1 }
                ],
                totalAmount: (createdProducts[1].price * 2) + createdProducts[2].price,
                status: "pending"
            }
        ];

        await orderModel.insertMany(orders);
        console.log("Inserted Orders.");

        console.log("Successfully seeded database with Users, Products, and Orders!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Error seeding database:", err);
        process.exit(1);
    }
}

seedDB();
