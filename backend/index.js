require("dotenv").config();

const express  = require("express");

const mongoose  = require("mongoose");




mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Failed to connect:", err));



const app = express();
app.get("/", (req, res)=>{
    res.send("Hello")
})

app.listen(5000, ()=> console.log("Backend is running"))