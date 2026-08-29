const mongoose = require("mongoose");

const mockBseCounterSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: true
    },

    lastTradeId: {
        type: Number,
        default: 1000
    }
});

module.exports = mongoose.model(
    "MockBseCounter",
    mockBseCounterSchema
);