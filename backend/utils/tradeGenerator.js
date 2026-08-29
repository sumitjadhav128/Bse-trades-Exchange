const clients = [
    "ABC Securities",
    "XYZ Capital",
    "PQR Investments",
    "Reliance Broking",
    "Global Traders"
];

const symbols = [
    "RELIANCE",
    "TCS",
    "INFY",
    "HDFCBANK",
    "ICICIBANK",
    "SBIN",
    "ITC",
    "TATAMOTORS",
    "WIPRO",
    "LT"
];

function generateTrades(count = 3000, startingId = 1000) {

    const trades = [];

    for (let i = 1; i <= count; i++) {

        const tradeId = startingId + i;

        const trade = {

            tradeId: `T${tradeId}`,

            client:
                clients[
                    Math.floor(
                        Math.random() * clients.length
                    )
                ],

            symbol:
                symbols[
                    Math.floor(
                        Math.random() * symbols.length
                    )
                ],

            quantity:
                Math.floor(Math.random() * 1000) + 1,

            price:
                Number(
                    (Math.random() * 4000 + 500)
                        .toFixed(2)
                ),

            timestamp:
                new Date().toISOString()
        };

        trades.push(trade);
    }

    return trades;
}

module.exports = generateTrades;