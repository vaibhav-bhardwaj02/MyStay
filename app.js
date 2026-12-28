if(process.env.NODE_ENV!="production"){
    require("dotenv").config();
}

const express= require("express");
const app=express();
const mongoose=require("mongoose");
const path= require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session= require("express-session");
const MongoStore = require('connect-mongo').default;
const flash= require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

//defining routes for each model-------------------------
const listingRouter= require("./routes/listing.js");// routes of /listing ------
const reviewRouter= require("./routes/review.js");// routes for /reviews------------
const userRouter= require("./routes/user.js");// routes for /users------------


const dbUrl = process.env.ATLASDB_URL;
async function main() {
    await mongoose.connect(dbUrl);
}

main().then(()=>{console.log("connection to DB")}).catch((err)=>{console.log(err);});


app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));

//defining session-----------
const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24*3600,
});
store.on("error", (err)=>{
    console.log("ERROR in MONGO SESSION STORE", err);
});
const sessionOption = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly: true,
    }
};

app.use(session(sessionOption));
app.use(flash());

//------------using passport-------------------
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//middleware for showing flaash
app.use((req,res,next)=>{
    res.locals.successMsg= req.flash("success");
    res.locals.errorMsg= req.flash("error");
    res.locals.currUser= req.user;
    next();
});

//using routes for each model----------------------
app.use("/listings", listingRouter);//to use listing routes ---------------
app.use("/listings/:id/reviews", reviewRouter);// to use reviews route-----------
app.use("/", userRouter);// to use user route-----------

app.get("/", (req, res) => {
  res.redirect("/listings");
});

// defining error handling middleware-------------
app.all("/{*splat}", (req, res, next) => {
    console.log("Requested URL:", req.originalUrl);
    console.log("Request Method:", req.method);
    next(new ExpressError(404, "Page Not Found"));
});

app.use((err,req,res,next)=>{
    console.log(err);
    let {status=500, message="Something went wrong"}=err;
    res.status(status).render("error.ejs", {message});
});

app.listen(8080,()=>{
    console.log("Server is listening");
});