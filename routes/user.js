const express= require("express");
const router= express.Router();
const User= require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport= require("passport");
const { savedRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");

//1.formRoute for signup and 2.postRoute for signup
router.route("/signup")
        .get(userController.renderSignupForm)
        .post(wrapAsync(userController.signup));

//1.formRoute for login and 2.postRoute for login
router.route("/login")
        .get(userController.renderLoginForm)
        .post(savedRedirectUrl,
            passport.authenticate("local", {//actual login is done by passport
                failureRedirect: "/login",
                failureFlash: true,
            }),
        userController.login
        );

//route for logout
router.get("/logout", userController.logout);

module.exports = router;