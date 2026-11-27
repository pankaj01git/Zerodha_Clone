require('dotenv').config({path: require("path").join(__dirname, ".env")});
const cors = require("cors");
const bodyParser = require("body-parser");

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const {HoldingsModel} = require("./model/HoldingsModel");
const {PositionModel} = require("./model/PositionModel");
const {OrdersModel} = require("./model/OrdersModel");
const authRoute = require("./routes/auth");
const app = express();
const PORT = process.env.PORT || 3002;
const url = process.env.MONGODB_URL;

app.use(cors());
app.use(bodyParser.json());
app.use("/auth", authRoute);

app.get('/allHoldings', async(req, res)=>{
    try{
        const allHoldings = await HoldingsModel.find({});
        res.json(allHoldings);
    }catch (err){
        console.error("Error fetching holdings:", err);
        res.status(500).json({message: "Failed to fetch holdings"})
    }
});

app.get('/allPositions', async(req, res)=>{
    try{
        const allPositions = await PositionModel.find({});
        res.json(allPositions);
    }catch (err){
        console.error("Error fetching positions:", err);
        res.status(500).json({message: "Failed to fetch positions"})
    }
    
});

app.post('/newOrder', async(req, res)=> {
    try{
        console.log("data received", req.body);
        const newOrder = new OrdersModel({
            name: req.body.name,
            qty: Number(req.body.qty),
            price: Number(req.body.price),
            mode: req.body.mode,
        });

        await newOrder.save();
        res.send("Order Saved");
    }catch (err){
        console.error("Error saving order:", err);
        res.status(500).json({message: "Failed to save order"})
    }
});

const dashboardBuildPath = path.join(__dirname, "../dashboard/build");
app.use("/dashboard", express.static(dashboardBuildPath));
app.get(/^\/dashboard(\/.*)?$/, (req, res) => {
    res.sendFile(path.join(dashboardBuildPath, "index.html"));
});

const frontendBuildPath = path.join(__dirname, "../frontend/build");
app.use(express.static(frontendBuildPath));
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendBuildPath, "index.html"));
});

mongoose
    .connect(url)
    .then(() => {
        console.log("DB connected");
        app.listen(PORT, () => {
            console.log(`App started on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("DB connection error:", err);
    });