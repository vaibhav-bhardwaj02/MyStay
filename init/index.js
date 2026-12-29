require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const InitData = require("./data.js");
const Listing = require("../models/listing.js");

const dbUrl = process.env.ATLASDB_URL;

async function main() {
    if (!dbUrl) {
        throw new Error("ATLASDB_URL is missing. Check your .env file.");
    }
    await mongoose.connect(dbUrl);
    console.log("Connected to MongoDB Atlas");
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
            owner: "6b3291f553fc88fa42d9cc6e" // Replace with your Atlas user _id if different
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
        console.log("Database connection closed.");
    }
};

initDB().catch((err) => console.error("Initialization failed:", err));