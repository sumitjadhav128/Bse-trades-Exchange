const express = require("express");

const Trade = require("../models/Trade");

const {
    pullTrades,
    getPullStatus
} = require("../services/tradePullService");

const router = express.Router();


// Get all stored trades
router.get("/trades", async (req, res) => {

    try {

        console.log('trades hit')

        const { since } = req.query;

        let query = {};

        if (since) {

            query = {
                createdAt: {
                    $gt: new Date(since)
                }
            };

        }


        const trades = await Trade.find(query)
            .sort({ timestamp: -1 });

        
            console.log("response sent")
        res.status(200).json({
            success: true,
            count: trades.length,
            trades
        });

    } catch (error) {

        console.error(
            "Failed to fetch trades:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch trades"
        });

    }

});


// Get current pull status
router.get("/pull-status", (req, res) => {

    res.json({
        success: true,
        pulling: getPullStatus()
    });

});


// Start a new pull
router.post("/start-pull", (req, res) => {

    if (getPullStatus()) {

        return res.status(409).json({
            success: false,
            message: "A trade pull is already in progress"
        });

    }


    pullTrades();


    res.status(202).json({
        success: true,
        message: "Trade pull started"
    });

});


module.exports = router;