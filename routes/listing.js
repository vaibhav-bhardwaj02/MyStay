const express= require("express");
const router= express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing= require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing}= require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});

//--1.index route and 2.create route
router.route("/")
        .get(wrapAsync(listingController.index))//index inside llistingscontroller
        .post(isLoggedIn, upload.single("list[image]"), validateListing, wrapAsync(listingController.createListing));


//---new route
router.get("/new", isLoggedIn, listingController.renderNewForm);

//---search route
router.get("/search", wrapAsync(listingController.searchListings));

router.post("/:id/confirm-location",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.confirmLocation)
);

router.post("/:id/cancel-location",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.cancelLocation)
);

//---category filter route
router.get("/category/:category", wrapAsync(listingController.filterByCategory));

//---1.show route and 2.update route and 3.delete route
router.route("/:id")
        .get(wrapAsync(listingController.showListing))
        .put(isLoggedIn, isOwner, upload.single("list[image]"), validateListing, wrapAsync(listingController.updateListing))
        .delete(isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));


//---edit route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports= router;