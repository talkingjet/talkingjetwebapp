const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
const {linksEN, socMedia, navEN, footerEN} = require('../links');
const {logo, burger, bin, pen, arrow} = require('../../public/svg');
const Blog = require('../models/Blog');
const cloudinary = require('cloudinary').v2;


/* ---------------------------- /blog */
//BLOG LIST
router.get('/list', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Articles",
        description: routeDescriptionEN.main,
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

        res.render('english/blog/blog-list', {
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
        lang: 'en',
        title: "Blog post",
        description: routeDescriptionEN.main,
        css: "/css/style-blog-post.css",
        js: "#",
    }
    const defaultImg = "/img/img-default-1.jpeg"
    try {
        const blogPost = await Blog.findOne({_id: req.params.postID});

        res.render('english/blog/blog-post-new', {locals, blogPost, defaultImg})

    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Blog post template
router.get('/template', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Blog post",
        description: routeDescriptionEN.main,
        css: "/css/style-blog-post.css",
        js: "#",
    }
    res.render('english/blog/blog-template', {locals})
});

//ADD BLOG post form
router.get('/add', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Add blog post",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",

    }
    try {
        const blogList = await Blog.aggregate([{ $sort: { createdAt: -1 } }])
        res.render('english/blog/add', {layout: 'layouts/layout-admin', locals, bin, pen, blogList})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// ADD BLOG POST - post
router.post('/add', async (req, res)=>{
    try {
        const { 
            title, 
            summary,
            section1Type, section1bold, section1,
            section2Type, section2bold, section2,
            section3Type, section3bold, section3,
            section4Type, section4bold, section4,
            section5Type, section5bold, section5
        } = req.body;

        // Create sections array with all provided sections
        const sections = [];
        
        // Add each section if it has content
        sections.push({ type: section1Type, bold: section1bold, text: section1 });
        sections.push({ type: section2Type, bold: section2bold, text: section2 });
        sections.push({ type: section3Type, bold: section3bold, text: section3 });
        sections.push({ type: section4Type, bold: section4bold, text: section4 });
        sections.push({ type: section5Type, bold: section5bold, text: section5 });

        const blog = await Blog.create({
            title, summary,
            sections
        });
        
        res.redirect('/en/blog/add'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});


//EDIT BLOG post form
router.get('/edit/:postID', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Edit blog post",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",

    }
    const defaultImg = "/img/img-default-1.jpeg"
    try {
        const blogPost = await Blog.findOne({_id: req.params.postID});
        res.render('english/blog/edit', {layout: 'layouts/layout-admin', locals, bin, pen, blogPost, defaultImg})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// EDIT BLOG POST - post
router.post('/edit', async (req, res)=>{
    try {
        const { 
            postID,
            title,
            summary,
            section1Type, section1bold, section1,
            section2Type, section2bold, section2,
            section3Type, section3bold, section3,
            section4Type, section4bold, section4,
            section5Type, section5bold, section5
        } = req.body;

        // Create sections array with all provided sections
        const sections = [];
        
        // Add each section if it has content
        sections.push({ 
            type: section1Type, 
            bold: section1bold,
            text: section1 
        });
        sections.push({ 
            type: section2Type, 
            bold: section2bold,
            text: section2 
        });
        sections.push({ 
            type: section3Type, 
            bold: section3bold,
            text: section3 
        });
        sections.push({ 
            type: section4Type, 
            bold: section4bold,
            text: section4 
        });
        sections.push({ 
            type: section5Type, 
            bold: section5bold,
            text: section5 
        });

        // Update the existing blog post
        await Blog.findByIdAndUpdate(postID, {
            title,
            summary,
            sections
        });
        
        res.redirect('/en/blog/add'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//DELETE BLOG post from DB
router.get('/delete/:postID', async (req, res)=>{
    try {
        const blog = await Blog.findById(req.params.postID); // session or JWT-based

        // Delete all images from Cloudinary for all sections
        if (blog && blog.sections && blog.sections.length > 0) {
            for (const section of blog.sections) {
                if (section.img_publicId) {
                    await cloudinary.uploader.destroy(section.img_publicId);
                }
            }
        }
        
        await Blog.findByIdAndDelete(req.params.postID);
        res.redirect('/en/blog/add'); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});


module.exports = router;