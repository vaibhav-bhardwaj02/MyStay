const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geoCodingClient = mbxGeocoding({accessToken: mapToken});
const { cloudinary } = require("../cloudConfig.js");

//index route callback
module.exports.index = async (req,res)=>{
    const allListing= await Listing.find({});
    res.render("listings/index.ejs",{allListing, category: null, searchQuery: null});
};
//newform route callback
module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};
// show route callback
module.exports.showListing = async (req, res)=>{
    let {id}= req.params;
    const listData = await Listing.findById(id).populate({path: "reviews", populate:{path: "author"}}).populate("owner");
    if(!listData){
        req.flash("error", "Listing you tried to access is deleted!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listData});
};
// create new listing callback
module.exports.createListing = async (req,res)=>{ 
    const response= await geoCodingClient.forwardGeocode({
        query: req.body.list.location,
        limit: 1,
    }).send();
    let url = req.file.path;
    let filename = req.file.filename;
    const newList= new Listing(req.body.list);
    newList.owner = req.user._id;
    newList.image = {url, filename};
    newList.geometry = response.body.features[0].geometry;
    await newList.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async(req,res)=>{
    let {id}=req.params;
    const listData = await Listing.findById(id);
    if(!listData){
        req.flash("error", "Listing you tried to access is deleted!");
        return res.redirect("/listings");
    }
    let orgImageUrl=listData.image.url;
    orgImageUrl = orgImageUrl.replace("/upload","/upload/h_300/w_250");
    res.render("listings/edit.ejs", {listData, orgImageUrl});
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    // Find existing listing
    let updatedList = await Listing.findById(id);
    // Check whether location or country has changed
    let locationChanged =
        updatedList.location !== req.body.list.location ||
        updatedList.country !== req.body.list.country;
    // If location has changed, geocode it
    if (locationChanged) {
        try {
            const response = await geoCodingClient.forwardGeocode({
                query: `${req.body.list.location}, ${req.body.list.country}`,
                limit: 1,
            }).send();
            // Check whether Mapbox found any result
            if (!response.body.features.length) {
                throw new Error("Mapbox could not find the updated location.");
            }
            const feature = response.body.features[0];
            // Store the pending update in the session
            let pendingUpdates = req.session.pendingListingUpdates || {};
            pendingUpdates[id] = {
                list: req.body.list,
                geometry: feature.geometry,
                placeName: feature.place_name,
                image: req.file ? {
                    url: req.file.path,
                    filename: req.file.filename
                } : null
            };
            req.session.pendingListingUpdates = pendingUpdates;
            // Show confirmation page instead of saving immediately
            return res.render("listings/confirmLocation.ejs", {
                listData: updatedList,
                newLocation: req.body.list.location,
                newCountry: req.body.list.country,
                placeName: feature.place_name
            });
        } catch (err) {
            console.error("Mapbox geocoding failed:", err);
            // Delete newly uploaded image if the update cannot proceed
            if (req.file) {
                try {
                    await cloudinary.uploader.destroy(req.file.filename);
                } catch (cloudErr) {
                    console.error("Cloudinary cleanup failed:", cloudErr);
                }
            }
            req.flash("error", "Location could not be verified. Your listing was not updated.");
            return res.redirect(`/listings/${id}/edit`);
        }
    }
    updatedList.set(req.body.list);// Location has not changed: update directly
    // Update image if a new one was uploaded
    if (req.file) {
        updatedList.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }
    await updatedList.save();
    req.flash("success", "Listing updated!");
    res.redirect("/listings");
};

module.exports.confirmLocation = async (req, res) => {
    let { id } = req.params;
    let pendingUpdates = req.session.pendingListingUpdates || {};
    let pendingData = pendingUpdates[id];
    if (!pendingData) {
        req.flash("error", "No pending location update found. Please try again.");
        return res.redirect(`/listings/${id}/edit`);
    }
    let updatedList = await Listing.findById(id);
    if (!updatedList) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }
    // Apply the confirmed listing details
    updatedList.set(pendingData.list);
    // Apply the new Mapbox coordinates
    updatedList.geometry = pendingData.geometry;
    // Update image if a new one was uploaded
    if (pendingData.image) {
        updatedList.image = pendingData.image;
    }
    await updatedList.save();
    // Remove pending update from session
    let remainingUpdates = { ...pendingUpdates };
    delete remainingUpdates[id];
    req.session.pendingListingUpdates = remainingUpdates;
    req.flash("success", "Listing and map location updated!");
    res.redirect("/listings");
};

module.exports.cancelLocation = async (req, res) => {
    let { id } = req.params;
    let pendingUpdates = req.session.pendingListingUpdates || {};
    let pendingData = pendingUpdates[id];
    if (!pendingData) {
        req.flash("error", "No pending update found. Please try again.");
        return res.redirect(`/listings/${id}/edit`);
    }
    let updatedList = await Listing.findById(id);
    if (!updatedList) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }
    // Copy the submitted listing details
    let listData = { ...pendingData.list };
    // Remove location and country from the update
    // so their previous values remain unchanged
    delete listData.location;
    delete listData.country;
    // Update all other listing details
    updatedList.set(listData);
    // Update image if a new image was uploaded
    if (pendingData.image) {
        updatedList.image = pendingData.image;
    }
    // Save listing with previous location and geometry
    await updatedList.save();
    // Remove pending update from session
    let remainingUpdates = { ...pendingUpdates };
    delete remainingUpdates[id];
    req.session.pendingListingUpdates = remainingUpdates;
    console.log(
        `Location update cancelled for listing ${id}. Previous location and map coordinates preserved. Other listing changes saved.`
    );
    req.flash("success","Listing updated! Your previous location and map coordinates have been kept unchanged.");
    res.redirect("/listings");
};

module.exports.deleteListing = async (req,res)=>{
    let {id} =req.params;
    const deletedList= await Listing.findByIdAndDelete(id);
    console.log(deletedList);
    req.flash("success", "Listing deleted!");
    res.redirect("/listings");
};

module.exports.filterByCategory = async (req, res) => {
    const { category } = req.params;
    const allListing = await Listing.find({
        category: category
    });
    res.render("listings/index.ejs", { allListing, category, searchQuery: null });
};


module.exports.searchListings = async (req, res) => {
    let searchQuery = req.query.q;
    // Handle missing or invalid search input
    if (typeof searchQuery !== "string") {
        return res.redirect("/listings");
    }
    // Remove unnecessary spaces
    searchQuery = searchQuery.trim();
    // Handle empty searches
    if (!searchQuery) {
        return res.redirect("/listings");
    }
    // Escape special regex characters
    const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Search across the five selected fields
    const allListing = await Listing.find({
        $or: [
            { title: { $regex: escapedQuery, $options: "i" } },
            { description: { $regex: escapedQuery, $options: "i" } },
            { location: { $regex: escapedQuery, $options: "i" } },
            { country: { $regex: escapedQuery, $options: "i" } },
            { category: { $regex: escapedQuery, $options: "i" } }
        ]
    });
    res.render("listings/index.ejs", {
        allListing,
        category: null,
        searchQuery
    });
};
