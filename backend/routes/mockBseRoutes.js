const express = require("express");

const MockBseCounter = require("../models/MockBseCounter");
const generateTrades = require("../utils/tradeGenerator");

const router = express.Router();

router.get("/getTrades", async (req, res) => {

    try {

        const delay = Number(req.query.delay) || 5000;

        console.log(
            `Mock BSE: Pull started. Delay: ${delay}ms`
        );


        await new Promise((resolve) => {
            setTimeout(resolve, delay);
        });


        // Get or create the Mock BSE counter
        const counter = await MockBseCounter.findOneAndUpdate(
            { name: "trade-counter" },
            { $inc: { lastTradeId: 3000 } },
            {
                new: true,
                upsert: true
            }
        );


        const endingId = counter.lastTradeId;

        const startingId = endingId - 3000;


        // Generate a new batch of trades
        const trades = generateTrades(
            3000,
            startingId
        );


        console.log(
            `Mock BSE: Pull completed. ${trades.length} new trades generated.`
        );


        res.json({
            success: true,
            count: trades.length,
            trades
        });

    } catch (error) {

        console.error(
            "Mock BSE error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Mock BSE failed"
        });

    }
});

module.exports = router;