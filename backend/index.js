const express  = require("express");

const mongoose  = require("mongoose");
mongoose.connect(
    "mongodb+srv://architaagrawal25_db_user:M9Tfkd4e9S67ftMO@cluster0.d6diogy.mongodb.net/?appName=Cluster0"
).then(
    () => {
        console.log("Connected");
    }
).catch(
    () => {
        console.log("Failed");
    }
)

const app = express();
app.get("/", (req, res)=>{
    res.send("Hello")
})

app.listen(5000, ()=> console.log("Backend is running"))