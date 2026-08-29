const axios = require("axios");

const Trade = require("../models/Trade");
const { getIO } = require("../socket/socket");

let isPulling = false;


const pullTrades = async () => {

    if (isPulling) {
        return {
            started: false,
            message: "A trade pull is already in progress"
        };
    }


    isPulling = true;

    console.log("Trade pull started...");


    try {

        const response = await axios.get(
            process.env.MOCK_BSE_URL,
            {
                params: {
                    delay: Number(process.env.MOCK_BSE_DELAY)
                }
            }
        );


        const trades = response.data.trades;

        console.log(
            `${trades.length} trades received from Mock BSE`
        );


        await Trade.insertMany(trades, {
            ordered: false
        });


        console.log("Trades saved to MongoDB");


        getIO().emit("pullCompleted");


        console.log("pullCompleted event emitted");


        return {
            started: true,
            trades: trades
        };

    } catch (error) {

        console.error(
            "Trade pull failed:",
            error.message
        );

        getIO().emit("pullFailed");


        return {
            started: true,
            error: true
        };

    } finally {

        isPulling = false;

    }
};


const getPullStatus = () => {
    return isPulling;
};


module.exports = {
    pullTrades,
    getPullStatus
};