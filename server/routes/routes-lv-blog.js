const express = require('express');
const router = express.Router();
const {routeDescriptionLV} = require('../../public/js/route-description');
const {linksLV, socMedia, navLV, footerLV} = require('../links');
const {logo, burger, bin, pen, arrow} = require('../../public/svg');
const Blog = require('../models/Blog');
const cloudinary = require('cloudinary').v2;


/* ---------------------------- /blog */
//BLOG LIST
router.get('/list', async (req, res)=>{
    const locals = {
        title: "Raksti",
        description: routeDescriptionLV.main,
        css: "/css/style-list.css",
        js: "#",
    }
    
    try {
        const blogList = await Blog.aggregate([{ $sort: { createdAt: -1 } }]);
        const defaultImg = "/img/img-default-1.jpeg";

        const perPage = 10;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(blogList.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedBlogList = blogList.slice(start, end);

        res.render('latvian/blog/blog-list', {
            locals, defaultImg, 
            paginatedBlogList, page, totalPages,
            arrow
        })

    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//BLOG POST
router.get('/post/:postID', async (req, res)=>{
    const locals = {
        title: "Raksts",
        description: routeDescriptionLV.main,
        css: "/css/style-blog-post.css",
        js: "#",
    }
    const defaultImg = "/img/img-default-1.jpeg"
    try {
        const blogPost = await Blog.findOne({_id: req.params.postID});

        res.render('latvian/blog/blog-post-new', {locals, blogPost, defaultImg})

    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});




module.exports = router;