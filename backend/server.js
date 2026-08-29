require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");
const mockBseRoutes = require("./routes/mockBseRoutes");
const tradeRoutes = require("./routes/tradeRoutes");

const {
    initializeSocket
} = require("./socket/socket");

const app = express();

const server = http.createServer(app);

app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
    res.json({
        message: "BSE Trades Backend is running"
    });
});

app.use("/", mockBseRoutes);
app.use("/", tradeRoutes);

initializeSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});