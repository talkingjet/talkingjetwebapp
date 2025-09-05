const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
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

//Product page template
router.get('/template', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Product",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "#",
    }
    res.render('english/shop/product-template', {locals,})
});

//Payment history
router.get('/payment-history', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Payment history",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "#",
    }
    res.render('english/shop/payment-history', {locals,})
});

//VIDEO LIST
router.get('/video-list', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Videos",
        description: routeDescriptionEN.main,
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

        res.render('english/shop/list-video', {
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
        lang: 'en',
        title: "Learning centre",
        description: routeDescriptionEN.main,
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

        res.render('english/shop/list-course', {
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
        lang: 'en',
        title: "About product - course",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "#",
    }

    try {
        // Get profile from database using userId
        const course = await ProductCourse.findById(req.params.productID);
        locals.title = course.title

        res.render('english/shop/product-about-course', {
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
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "#",
    }

    try {
        const video = await ProductVideo.findById(req.params.pID);
        locals.title = video.title

        res.render('english/shop/product-purchased-video', {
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
        lang: 'en',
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
            return res.redirect('/en/login/0');
        }

        // Get profile from database using userId
        const myProfile = await Profile.findById(userId);
        
        if (!myProfile) {
            // Handle case when profile is not found
            return res.redirect('/en/login/0');
        }

        locals.myProfileID = myProfile._id;

        // Get profile from database using userId
        const course = await ProductCourse.findById(req.params.productID);
        locals.title = course.title

        res.render('english/shop/product-purchased-course', {
            locals, download, myProfile, course
        });
    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});

//---------------------------------------------- PRODUCT VIDEO
//ADD product to Shop
router.get('/add-product-video', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Add product - video",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js"
    }
    try {
        const productVideo = await ProductVideo.aggregate([{ $sort: { createdAt: -1 } }])

        res.render('english/shop/add-product-video', {layout: 'layouts/layout-admin', locals, bin, pen, productVideo})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// ADD product-video - post
router.post('/add-product-video', async (req, res)=>{
    try {
        const {title, summary, link, text, price, priceId, productId, stripeConnect} = req.body;

        const productVideo = await ProductVideo.create({title, summary, link, text, price, priceId, productId, stripeConnect});
        
        res.redirect('/en/shop/add-product-video'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// EDIT product-video
router.get('/edit-product-video/:productId', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Edit product - video",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js"
    }
    const defaultImg = "/img/img-default-1.jpeg"
    try {
        const productVideo = await ProductVideo.findById(req.params.productId);        
        res.render('english/shop/edit-product-video', {
            layout: 'layouts/layout-admin', locals, bin, pen,
             productVideo, defaultImg
            })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// EDIT product-video POST
router.post('/edit-product-video/:pId', async (req, res)=>{
    try {
        const {title, summary, link, text} = req.body;
 
        const product = await ProductVideo.findByIdAndUpdate(req.params.pId, {
            title, summary, link, text,
        });        
        res.redirect('/en/shop/add-product-video'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//DELETE Product-video post from DB
router.get('/delete-video/:pID', async (req, res)=>{
    try {
        const video = await ProductVideo.findById(req.params.pId); // session or JWT-based

        // Delete old image from Cloudinary if it exists
        if (video.imgMain_publicId) {
          await cloudinary.uploader.destroy(video.imgMain_publicId);
        }
        await ProductVideo.findByIdAndDelete(req.params.pID);
        res.redirect('/en/shop/add-product-video'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//---------------------------------------------- PRODUCT COURSE
//ADD product to Shop
router.get('/add-product-course', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Add product - course",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js"
    }
    try {
        const productCourse = await ProductCourse.aggregate([{ $sort: { createdAt: -1 } }])

        res.render('english/shop/add-product-course', {
            layout: 'layouts/layout-admin', locals, bin, pen, 
            productCourse
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// ADD product-course - post
router.post('/add-product-course', async (req, res)=>{
    try {
        const {
            author, title, summary, 
            video1, video2, video3, video4, video5, video6, video7, video8, video9, video10,
            video11, video12, video13, video14, video15, video16, video17, video18, video19, video20,
            text, price, priceId, productId, stripeConnect} = req.body;
        const videos = [
            video1, video2, video3, video4, video5, video6, video7, video8, video9, video10,
            video11, video12, video13, video14, video15, video16, video17, video18, video19, video20,
        ];

        const course = await ProductCourse.create({
            author, title, summary, videos, text, price, priceId, productId, stripeConnect
        });

        res.redirect('/en/shop/add-product-course'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// EDIT product-course
router.get('/edit-product-course/:productId', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Edit product - course",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js"
    }
    const defaultImg = "/img/img-default-1.jpeg"
    try {
        const productCourse = await ProductCourse.findById(req.params.productId);        
        res.render('english/shop/edit-product-course', {
            layout: 'layouts/layout-admin', locals, bin, pen, productCourse, defaultImg
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// EDIT product-course POST
router.post('/edit-product-course/:pId', async (req, res)=>{
    try {
        const {
            author, title, summary, 
            video1, video2, video3, video4, video5, video6, video7, video8, video9, video10,
            video11, video12, video13, video14, video15, video16, video17, video18, video19, video20,
            down1, down2, down3, down4, down5, down6, down7, down8, down9, down10,
            down11, down12, down13, down14, down15, down16, down17, down18, down19, down20,
            img1, img2, img3, img4, img5, text, price, priceId, productId, stripeConnect} = req.body;
        const img = [img1, img2, img3, img4, img5,];
        const videos = [
            video1, video2, video3, video4, video5, video6, video7, video8, video9, video10,
            video11, video12, video13, video14, video15, video16, video17, video18, video19, video20,
        ];
        const downloads = [
            down1, down2, down3, down4, down5, down6, down7, down8, down9, down10,
            down11, down12, down13, down14, down15, down16, down17, down18, down19, down20,
        ]

        const product = await ProductCourse.findByIdAndUpdate(req.params.pId, {
            author,title, summary, videos, downloads, img, text, price, priceId, productId, stripeConnect
        });        
        res.redirect('/en/shop/add-product-course'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//DELETE Product-course post from DB
router.get('/delete-course/:pID', async (req, res)=>{
    try {
        const course = await ProductCourse.findById(req.params.pID);

        // Delete old image from Cloudinary if it exists
        if (course.imgMain_publicId) {
          await cloudinary.uploader.destroy(course.imgMain_publicId);
        }
        await ProductCourse.findByIdAndDelete(req.params.pID);
        res.redirect('/en/shop/add-product-course'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

module.exports = router;