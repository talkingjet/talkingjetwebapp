const express = require('express');
const router = express.Router();
const {routeDescriptionLV} = require('../../public/js/route-description');
const {bin, pen, arrow, download} = require('../../public/svg');
const ProductVideo = require('../models/ProductVideo');
const ProductCourse = require('../models/ProductCourse');
const Profile = require('../models/Profile');

const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { profileStorage, uiStorage } = require('../config/cloudinary');
const upload = multer({ storage: profileStorage });
const uploadUI = multer({ storage: uiStorage });



/* ---------------------------- ../shop */

//VIDEO LIST
router.get('/video-list', async (req, res)=>{
    const locals = {
        title: "Video",
        description: routeDescriptionLV.main,
        css: "/css/style-list.css",
        js: "#",
    }
    const defaultImg = "/img/img-default-1.jpeg";
    try {
        const videoList = await ProductVideo.aggregate([{ $sort: { createdAt: -1 } }]);

        const perPage = 12;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(videoList.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedvideoList = videoList.slice(start, end);

        res.render('latvian/shop/list-video', {
            locals, defaultImg,
            paginatedvideoList, page, totalPages,
            arrow
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//COURSE LIST
router.get('/course-list', async (req, res)=>{
    const locals = {
        title: "Mācību centrs",
        description: routeDescriptionLV.main,
        css: "/css/style-list.css",
        js: "#",
    }
    const defaultImg = "/img/img-default-1.jpeg";
    try {
        const courseList = await ProductCourse.aggregate([{ $sort: { createdAt: -1 } }]);

        const perPage = 12;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(courseList.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedcourseList = courseList.slice(start, end);

        res.render('latvian/shop/list-course', {
            locals, arrow, defaultImg,
            paginatedcourseList, page, totalPages,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//About product - course
router.get('/product-about-course/:productID', async (req, res)=>{
    const locals = {
        myProfileID: "",
        title: "Par kursu",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "#",
    }

    try {
        // Get profile from database using userId
        const course = await ProductCourse.findById(req.params.productID);
        locals.title = course.title

        res.render('latvian/shop/product-about-course', {
            locals, download, course
        });
    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});

//Purchased product - video
router.get('/product-purchased-video/:pID', async (req, res)=>{
    const locals = {
        title: "",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "#",
    }

    try {
        const video = await ProductVideo.findById(req.params.pID);
        locals.title = video.title

        res.render('latvian/shop/product-purchased-video', {
            locals, video
        });
    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});
//Purchased product - course
router.get('/product-purchased-course/:productID', async (req, res)=>{
    const locals = {
        myProfileID: "",
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "#",
    }

    try {
        // Get userId from cookie
        const userId = req.cookies.userId;
        
        if (!userId) {
            // Handle case when user is not logged in
            return res.redirect('/lv/login/0');
        }

        // Get profile from database using userId
        const myProfile = await Profile.findById(userId);
        
        if (!myProfile) {
            // Handle case when profile is not found
            return res.redirect('/lv/login/0');
        }

        locals.myProfileID = myProfile._id;

        // Get profile from database using userId
        const course = await ProductCourse.findById(req.params.productID);
        locals.title = course.title

        res.render('latvian/shop/product-purchased-course', {
            locals, download, myProfile, course
        });
    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});



module.exports = router;