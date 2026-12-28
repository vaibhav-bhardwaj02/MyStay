const mongoose= require("mongoose");
const Schema= mongoose.Schema;
const DEFAULT_IMAGE= "https://images.unsplash.com/photo-1626255047415-fdb067552f9b?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const Review= require("./reviews.js");
const { cloudinary } = require("../cloudConfig.js");

const listingSchema= new Schema({
    title:{
        type: String,
        required: true,
    },
    description:{
        type: String,
    },
    image: {
        url: String,
        filename: String,    
    },
    price:{
        type: Number,
        required: true,
    },
    location:{
        type: String,
    },
    country:{
        type: String,
    },
    reviews:[{
        type: Schema.Types.ObjectId,
        ref: "Review",
    }],
    owner:{
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
        },
    },
    category: {
        type: String,
        enum: ["Trending", "Rooms", "Iconic Cities", "Mountains", "Castles", "Pools", "Camping", "Farms", "Arctic", "Boats"],
    }
});

//auto delete the reviews and image on cloudinary when listing is deleted
listingSchema.post("findOneAndDelete", async (OneList_data) => {
    if (OneList_data) {
        // Delete associated reviews
        await Review.deleteMany({ _id: { $in: OneList_data.reviews }
        });
        // Delete listing image from Cloudinary
        if (OneList_data.image?.filename &&
            OneList_data.image.url.includes("res.cloudinary.com")) {
            try {
                await cloudinary.uploader.destroy(OneList_data.image.filename);
                console.log("Listing image deleted from Cloudinary");
            } catch (err) {
                console.error("Cloudinary image deletion failed:", err);
            }
        }
    }
});


const Listing= mongoose.model("Listing", listingSchema);
module.exports= Listing;