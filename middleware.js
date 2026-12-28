const Listing = require("./models/listing.js");
const Review = require("./models/reviews.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

// const isLoggedIn = (req, res, next) => {
//     //console.log(req.user);
//     if (!req.isAuthenticated()) {//whenuser is logged out
//         req.session.redirectUrl= req.originalUrl;
//         req.flash("error", "You must be logged in!");
//         return res.redirect("/login");
//     }
//     next();//if user is authenticated then call the nect middleware
// };


const isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {

        if (req.method === "GET") {
            req.session.redirectUrl = req.originalUrl;
        } else {
            req.session.redirectUrl = req.get("Referer") || "/listings";
        }

        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }

    next();
};

const savedRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {//if exist
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;//delete after the session
    }
    next();//
};

const isOwner = async(req, res, next) => {
    let {id} = req.params;
    let listing= await Listing.findById(id);
    if (!listing.owner.equals(res.locals.currUser._id)) {//if not same 
        req.flash("error", "You are not the owwner!");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

const isReviewAuthor = async(req, res, next) => {
    let {id, reviewId} = req.params;
    let review= await Review.findById(reviewId);
    if (!review.author.equals(res.locals.currUser._id)) {//if not same 
        req.flash("error", "You did not create this review!");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

//to validate server side new.ejs form
const validateListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=> el.message).join(",");
        throw new ExpressError(400, errMsg);
    }
    next();
};

//to validate server side review form
const validateReview = (req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=> el.message).join(",");
        throw new ExpressError(400, errMsg);
    }
    next();
};


module.exports = { isLoggedIn, savedRedirectUrl, isOwner, validateListing, validateReview, isReviewAuthor};