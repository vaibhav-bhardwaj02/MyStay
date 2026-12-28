
const mongoose = require("mongoose");
const InitData = require("./data.js");
const Listing = require("../models/listing.js");

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/MyStay");
}

const initDB = async () => {
    try {
        await main();

        if (!Array.isArray(InitData.data) || InitData.data.length === 0) {
            throw new Error("Seed data is empty. Aborting initialization.");
        }

        console.log("Number of seed listings:", InitData.data.length);

        const newListings = InitData.data.map((obj) => ({
            ...obj,
            owner: "6b23a5ce929abd2237a26dbb"
        }));

        // Insert new listings first
        const insertedListings = await Listing.insertMany(newListings);

        // Verify insertion count
        if (insertedListings.length !== newListings.length) {
            throw new Error("Listing insertion count mismatch.");
        }

        // Delete previous listings, keeping the newly inserted ones
        const newIds = insertedListings.map((listing) => listing._id);

        await Listing.deleteMany({
            _id: { $nin: newIds }
        });

        console.log("Successfully inserted:", insertedListings.length);
        console.log("Old listings removed.");
        console.log("Total listings:", await Listing.countDocuments());

    } finally {
        await mongoose.connection.close();
    }
};

initDB().catch((err) => console.error("Initialization failed:", err));
