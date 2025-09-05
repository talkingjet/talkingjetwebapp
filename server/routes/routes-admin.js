const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
const {linksEN, socMedia, navEN, footerEN, month} = require('../links');
const {logo, arrow, burger, location, mail, person, back, comment, star, hand, attachment, cookie, bin, pen, starTwo, fillerIcons} = require('../../public/svg');
const headquartersLogin = process.env.ADMIN_HEADQUATERS_LOGIN;

const Content = require('../models/Content');
const PageSection = require('../models/PageSection');
const Statistics = require('../models/Statistics');
const Announcement = require('../models/Announcement'); //Taken down
const DmAdmin = require('../models/DmAdmin');


const {sectionIdEn, sectionIdLv} = require('../../public/js/pageSectionIds');
const {statisticDocuments} = require('../../public/js/statistics-document-ids');
const {announcements} = require('../../public/js/ids');
const contentID = "6836e5cfc510351136cd4268";
const {questions2025} = require('../../public/js/signUpQa');

const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
const Booking = require('../models/Booking');
const ProductVideo = require('../models/ProductVideo');
const ProductCourse = require('../models/ProductCourse');

// Middleware to set Latvian layout
router.use((req, res, next) => {
    res.locals.layout = 'layouts/layout-admin';
    next();
});

// Middleware to check admin authentication for /headquarters routes
router.use((req, res, next) => {
    // Allow access to login page and login POST
    if (
        (req.path === '/login' && req.method === 'GET') ||
        (req.path === '/login' && req.method === 'POST')
    ) {
        return next();
    }
    // Check for 'admin' cookie
    if (!req.cookies || !req.cookies.admin) {
        return res.redirect('/headquarters/login');
    }
    next();
});
/* ---------------------------------------- .../headquarters */
//Admin login
router.get('/login', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "Admin page",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "#",
    }
    res.clearCookie('admin');
    res.render('admin/login', {locals,})
});
//Admin login
router.post('/login', (req, res)=>{
    try {
        if (req.body.password === headquartersLogin) {
            res.cookie('admin', true, {
                maxAge: 1000 * 60 * 60 * 1000
            });
        } else {
            return res.redirect('/headquarters/login')
        }
        res.redirect('/headquarters')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Admin
router.get('/', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "Admin page",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "#",
    }
    const announcementClient = await Announcement.findOne({_id: announcements.forClients});
    const announcementMentor = await Announcement.findOne({_id: announcements.forMentors});

    const mentorDoc = await Statistics.findOne({_id: statisticDocuments.mentorAmount});
    const mentorAmount = mentorDoc.amount;
    const clientDoc = await Statistics.findOne({_id: statisticDocuments.clientsAmount});
    const clientAmount = clientDoc.amount;
    const bookingDoc = await Statistics.findOne({_id: statisticDocuments.bookedSessions});
    const bookingAmount = bookingDoc.amount;

    res.render('admin/admin', {
        locals, linksEN, mentorAmount, clientAmount, bookingAmount, announcementClient, announcementMentor
    })
});

// Dev Page
router.get('/development', (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Development",
        description: routeDescriptionEN.main,
        css: "/css/style-admin.css",
        js: "#",
    }
    res.render('admin/dev', locals)
});

//Template
router.get('/template', (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Empty template",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "/js/script.js",
    }
    res.render('admin/template', {locals, linksEN, socMedia, navEN, footerEN, logo, burger})
});

//SEND MESSAGE
router.get('/send-message', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Send message",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",

    }
    try {
        res.render('admin/message', {locals, linksEN, socMedia, navEN, footerEN, logo, burger, bin, pen,})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

// ---------------------------------------- MANAGE CONTENT ENGLISH -----------------------------------
//Manage content - HOME - EN
router.get('/en-content-home/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Home",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.home.one});
        const sec2 = await PageSection.findOne({_id: sectionIdEn.home.two});
        const sec3 = await PageSection.findOne({_id: sectionIdEn.home.three});
        const sec4 = await PageSection.findOne({_id: sectionIdEn.home.four});

        if (req.params.input === "text") {
            res.render('admin/manage-content/en-content-home-text', {locals, logo, modalAlert, sec1, sec2, sec3, sec4})
        } else {
            res.render('admin/manage-content/en-content-home-img', {locals, logo, sec1, sec2, sec3, sec4})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-home', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Subtitle,
            sec2Title, sec2Text, sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, sec3Text, sec3Box1Title, sec3Box2Title, sec3Box3Title,
        } = req.body;
        
        // HOME sec 1
        await PageSection.findByIdAndUpdate(sectionIdEn.home.one, {
            title: sec1Title,
            subtitle: sec1Subtitle,
        });
        // HOME sec 2
        await PageSection.findByIdAndUpdate(sectionIdEn.home.two, {
            title: sec2Title,
            text: [sec2Text],
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // HOME sec 3
        await PageSection.findByIdAndUpdate(sectionIdEn.home.three, {
            title: sec3Title,
            text: [sec3Text],
            boxes: [
                {
                title: sec3Box1Title,
                },
                {
                title: sec3Box2Title,
                },
                {
                title: sec3Box3Title,
                }
            ]
        });
        res.redirect('/headquarters/en-content-home/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - SERVICES - EN
router.get('/en-content-services/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Services",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.services.one});
        const sec2 = await PageSection.findOne({_id: sectionIdEn.services.two});
        const sec3 = await PageSection.findOne({_id: sectionIdEn.services.three});
        const sec4 = await PageSection.findOne({_id: sectionIdEn.services.four});
        const sec6 = await PageSection.findOne({_id: sectionIdEn.services.six});


        if (req.params.input === "text") {
            res.render('admin/manage-content/en-content-services-text', {locals, logo, modalAlert, sec1, sec2, sec3, sec4, sec6})
        } else {
            res.render('admin/manage-content/en-content-services-img', {locals, logo, sec1, sec2, sec3, sec4, sec6})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-services', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Subtitle,
            sec2Title, sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, sec3Box1Title, sec3Box2Title, sec3Box3Title, sec3Box1Text, sec3Box2Text, sec3Box3Text,
            sec4Title, sec4Box1Title, sec4Box2Title, sec4Box1Text, sec4Box2Text,
            sec6Subtitle, sec6Box1Title, sec6Box2Title, sec6Box3Title, sec6Box4Title, sec6Box1Text, sec6Box2Text, sec6Box3Text, sec6Box4Text,
        } = req.body;
        
        // SERVICES sec 1
        await PageSection.findByIdAndUpdate(sectionIdEn.services.one, {
            title: sec1Title,
            subtitle: sec1Subtitle,
        });
        // SERVICES sec 2
        await PageSection.findByIdAndUpdate(sectionIdEn.services.two, {
            title: sec2Title,
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // SERVICES sec 3
        await PageSection.findByIdAndUpdate(sectionIdEn.services.three, {
            title: sec3Title,
            boxes: [
                {
                title: sec3Box1Title,
                text: sec3Box1Text
                },
                {
                title: sec3Box2Title,
                text: sec3Box2Text
                },
                {
                title: sec3Box3Title,
                text: sec3Box3Text
                }
            ]
        });
        // SERVICES sec 4
        await PageSection.findByIdAndUpdate(sectionIdEn.services.four, {
            title: sec4Title,
            boxes: [
                {
                title: sec4Box1Title,
                text: sec4Box1Text
                },
                {
                title: sec4Box2Title,
                text: sec4Box2Text
                },
            ]
        });
        // SERVICES sec 6
        await PageSection.findByIdAndUpdate(sectionIdEn.services.six, {
            subtitle: sec6Subtitle,
            boxes: [
                {
                title: sec6Box1Title,
                text: sec6Box1Text
                },
                {
                title: sec6Box2Title,
                text: sec6Box2Text
                },
                {
                title: sec6Box3Title,
                text: sec6Box3Text
                },
                {
                title: sec6Box4Title,
                text: sec6Box4Text
                },
            ]
        });
        res.redirect('/headquarters/en-content-services/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - Self-Help Hub - EN
router.get('/en-content-sh-hub/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Self-Help Hub",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.shHub.one});
        const sec2 = await PageSection.findOne({_id: sectionIdEn.shHub.two});
        const sec3 = await PageSection.findOne({_id: sectionIdEn.shHub.three});
        const sec4 = await PageSection.findOne({_id: sectionIdEn.shHub.four});

        if (req.params.input === "text") {
            res.render('admin/manage-content/en-content-sh-hub-text', {
                locals, linksEN, socMedia, navEN, footerEN, logo, burger, bin, pen, modalAlert,
                sec1, sec2, sec3, sec4
            })        
        } else {
            res.render('admin/manage-content/en-content-sh-hub-img', {locals, logo, sec1, sec2, sec3, sec4})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-sh-hub', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Text, sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box1Text, sec1Box2Text, sec1Box3Text,
            sec2Title, sec2Text, sec2Blog1, sec2Blog2, sec2Blog3, sec2Blog4, sec2Available,
            sec3Title, sec3Text, sec3Video1, sec3Video2, sec3Video3, sec3Video4, sec3Available,
            sec4Title, sec4Text, sec4Course1, sec4Course2, sec4Course3, sec4Course4, sec4Available
        } = req.body;
        
        //Checkboxes for clickable content
        let sec2AvailableBlog = "";
        if (!sec2Available) {
            sec2AvailableBlog = "links_not_available";
        } else {
            sec2AvailableBlog = "links_are_available";
        }

        let sec3AvailableVideo = "";
        if (!sec3Available) {
            sec3AvailableVideo = "links_not_available";
        } else {
            sec3AvailableVideo = "links_are_available";
        }

        let sec4AvailableCourse = "";
        if (!sec4Available) {
            sec4AvailableCourse = "links_not_available";
        } else {
            sec4AvailableCourse = "links_are_available";
        }

        // SELF - HELP HUB sec 1
        await PageSection.findByIdAndUpdate(sectionIdEn.shHub.one, {
            title: sec1Title,
            text: [sec1Text],
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                }
            ]
        });
        // SELF - HELP HUB sec 2 with blog ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdEn.shHub.two, {
            title: sec2Title,
            text: [sec2Text],
            boxes: [
                {
                link: sec2Blog1,
                },
                {
                link: sec2Blog2,
                },
                {
                link: sec2Blog3,
                },
                {
                link: sec2Blog4,
                },
            ],
            info: [sec2AvailableBlog],
        });
        // SELF - HELP HUB sec 3 with video ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdEn.shHub.three, {
            title: sec3Title,
            text: [sec3Text],
            boxes: [
                {
                link: sec3Video1,
                },
                {
                link: sec3Video2,
                },
                {
                link: sec3Video3,
                },
                {
                link: sec3Video4,
                },
            ],
            info: [sec3AvailableVideo],

        });
        // SELF - HELP HUB sec 3 with course ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdEn.shHub.four, {
            title: sec4Title,
            text: [sec4Text],
            boxes: [
                {
                link: sec4Course1,
                },
                {
                link: sec4Course2,
                },
                {
                link: sec4Course3,
                },
                {
                link: sec4Course4,
                },
            ],
            info: [sec4AvailableCourse],
        });

        res.redirect('/headquarters/en-content-sh-hub/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - BECOME MENTOR - EN
router.get('/en-content-become-mentor/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Become mentor",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.becomeMentor.one});
        const sec2 = await PageSection.findOne({_id: sectionIdEn.becomeMentor.two});
        const sec3 = await PageSection.findOne({_id: sectionIdEn.becomeMentor.three});


        if (req.params.input === "text") {
            res.render('admin/manage-content/en-content-become-mentor-text', {locals, logo, modalAlert, sec1, sec2, sec3})
        } else {
            res.render('admin/manage-content/en-content-become-mentor-img', {locals, logo, sec1, sec2, sec3})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-become-mentor', async (req, res)=>{
    try {
        const { 
            sec1Title, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, sec1Box7Title, sec1Box8Title, 
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, sec1Box7Text, sec1Box8Text,
            sec2Title, 
            sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, 
            sec3Box1Title, sec3Box2Title, sec3Box3Title,
            sec3Box4Title, sec3Box5Title, sec3Box6Title, sec3Box4Text, sec3Box5Text, sec3Box6Text,
        } = req.body;
        
        // sec 1
        await PageSection.findByIdAndUpdate(sectionIdEn.becomeMentor.one, {
            title: sec1Title,
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                },
                                {
                title: sec1Box4Title,
                text: sec1Box4Text
                },
                {
                title: sec1Box5Title,
                text: sec1Box5Text
                },
                {
                title: sec1Box6Title,
                text: sec1Box6Text
                },
                {
                title: sec1Box7Title,
                text: sec1Box7Text
                },
                {
                title: sec1Box8Title,
                text: sec1Box8Text
                }
            ]
        });
        // sec 2
        await PageSection.findByIdAndUpdate(sectionIdEn.becomeMentor.two, {
            title: sec2Title,
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // sec 3
        await PageSection.findByIdAndUpdate(sectionIdEn.becomeMentor.three, {
            title: sec3Title,
            boxes: [
                {
                title: sec3Box1Title,
                },
                {
                title: sec3Box2Title,
                },
                {
                title: sec3Box3Title,
                },
                {
                title: sec3Box4Title,
                text: sec3Box4Text
                },
                {
                title: sec3Box5Title,
                text: sec3Box5Text
                },
                {
                title: sec3Box6Title,
                text: sec3Box6Text
                }
            ]
        });

        res.redirect('/headquarters/en-content-become-mentor/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - PRIVACY POLICY - EN
router.get('/en-content-privacy-policy', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Privacy policy",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.privacyPolicy});

        res.render('admin/manage-content/en-content-privacy-policy', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-privacy-policy', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdEn.privacyPolicy, {
            subtitle: sec1Subtitle,
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                },
                {
                title: sec1Box4Title,
                text: sec1Box4Text
                },
                {
                title: sec1Box5Title,
                text: sec1Box5Text
                },
                {
                title: sec1Box6Title,
                text: sec1Box6Text
                },
                {
                title: sec1Box7Title,
                text: sec1Box7Text
                },
                {
                title: sec1Box8Title,
                text: sec1Box8Text
                },
                {
                title: sec1Box9Title,
                text: sec1Box9Text
                },
                {
                title: sec1Box10Title,
                text: sec1Box10Text
                },
                {
                title: sec1Box11Title,
                text: sec1Box11Text
                },
                {
                title: sec1Box12Title,
                text: sec1Box12Text
                }
            ]
        });

        res.redirect('/headquarters/en-content-privacy-policy?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - COOKIE POLICY - EN
router.get('/en-content-cookie-policy', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Cookie policy",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.cookiePolicy});

        res.render('admin/manage-content/en-content-cookie-policy', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-cookie-policy', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdEn.cookiePolicy, {
            subtitle: sec1Subtitle,
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                },
                {
                title: sec1Box4Title,
                text: sec1Box4Text
                },
                {
                title: sec1Box5Title,
                text: sec1Box5Text
                },
                {
                title: sec1Box6Title,
                text: sec1Box6Text
                },
                {
                title: sec1Box7Title,
                text: sec1Box7Text
                },
                {
                title: sec1Box8Title,
                text: sec1Box8Text
                },
                {
                title: sec1Box9Title,
                text: sec1Box9Text
                },
            ]
        });

        res.redirect('/headquarters/en-content-cookie-policy?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - ABOUT US - EN
router.get('/en-content-about-us', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - About us",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.aboutUs});

        res.render('admin/manage-content/en-content-about-us', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-about-us', async (req, res)=>{
    try {
        const { 
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdEn.aboutUs, {
            boxes: [
                {
                text: sec1Box1Text
                },
                {
                text: sec1Box2Text
                },
                {
                text: sec1Box3Text
                },
                {
                text: sec1Box4Text
                },
            ]
        });

        res.redirect('/headquarters/en-content-about-us?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - TERMS OF SERVICE - EN
router.get('/en-content-terms', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Terms of Service",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.terms});

        res.render('admin/manage-content/en-content-terms', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-terms', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdEn.terms, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/en-content-terms?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//Manage content - MENTOR TERMS OF SERVICE - EN
router.get('/en-content-terms-mentor', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Mentor Terms of Service",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.termsMentor});

        res.render('admin/manage-content/en-content-terms-mentor', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/en-content-terms-mentor', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdEn.termsMentor, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/en-content-terms-mentor?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - SIGN UP
router.get('/en-content-sign-up/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - SIGN UP",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdEn.signUp});

        res.render('admin/manage-content/en-content-sign-up-img', {locals, sec1})

    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

// ---------------------------------------- MANAGE CONTENT LATVIAN -----------------------------------
//Manage content - HOME - LV
router.get('/lv-content-home/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Home LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.home.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.home.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.home.three});
        const sec4 = await PageSection.findOne({_id: sectionIdLv.home.four});

        if (req.params.input === "text") {
            res.render('admin/manage-content/lv-content-home-text', {locals, logo, modalAlert, sec1, sec2, sec3, sec4})
        } else {
            res.render('admin/manage-content/lv-content-home-img', {locals, logo, sec1, sec2, sec3, sec4})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-home', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Subtitle,
            sec2Title, sec2Text, sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, sec3Text, sec3Box1Title, sec3Box2Title, sec3Box3Title,
        } = req.body;
        
        // HOME sec 1
        await PageSection.findByIdAndUpdate(sectionIdLv.home.one, {
            title: sec1Title,
            subtitle: sec1Subtitle,
        });
        // HOME sec 2
        await PageSection.findByIdAndUpdate(sectionIdLv.home.two, {
            title: sec2Title,
            text: [sec2Text],
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // HOME sec 3
        await PageSection.findByIdAndUpdate(sectionIdLv.home.three, {
            title: sec3Title,
            text: [sec3Text],
            boxes: [
                {
                title: sec3Box1Title,
                },
                {
                title: sec3Box2Title,
                },
                {
                title: sec3Box3Title,
                }
            ]
        });
        res.redirect('/headquarters/lv-content-home/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - SERVICES - LV
router.get('/lv-content-services/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Services LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.services.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.services.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.services.three});
        const sec4 = await PageSection.findOne({_id: sectionIdLv.services.four});
        const sec6 = await PageSection.findOne({_id: sectionIdLv.services.six});


        if (req.params.input === "text") {
            res.render('admin/manage-content/lv-content-services-text', {locals, logo, modalAlert, sec1, sec2, sec3, sec4, sec6})
        } else {
            res.render('admin/manage-content/lv-content-services-img', {locals, logo, sec1, sec2, sec3, sec4, sec6})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-services', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Subtitle,
            sec2Title, sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, sec3Box1Title, sec3Box2Title, sec3Box3Title, sec3Box1Text, sec3Box2Text, sec3Box3Text,
            sec4Title, sec4Box1Title, sec4Box2Title, sec4Box1Text, sec4Box2Text,
            sec6Subtitle, sec6Box1Title, sec6Box2Title, sec6Box3Title, sec6Box4Title, sec6Box1Text, sec6Box2Text, sec6Box3Text, sec6Box4Text,
        } = req.body;
        
        // SERVICES sec 1
        await PageSection.findByIdAndUpdate(sectionIdLv.services.one, {
            title: sec1Title,
            subtitle: sec1Subtitle,
        });
        // SERVICES sec 2
        await PageSection.findByIdAndUpdate(sectionIdLv.services.two, {
            title: sec2Title,
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // SERVICES sec 3
        await PageSection.findByIdAndUpdate(sectionIdLv.services.three, {
            title: sec3Title,
            boxes: [
                {
                title: sec3Box1Title,
                text: sec3Box1Text
                },
                {
                title: sec3Box2Title,
                text: sec3Box2Text
                },
                {
                title: sec3Box3Title,
                text: sec3Box3Text
                }
            ]
        });
        // SERVICES sec 4
        await PageSection.findByIdAndUpdate(sectionIdLv.services.four, {
            title: sec4Title,
            boxes: [
                {
                title: sec4Box1Title,
                text: sec4Box1Text
                },
                {
                title: sec4Box2Title,
                text: sec4Box2Text
                },
            ]
        });
        // SERVICES sec 6
        await PageSection.findByIdAndUpdate(sectionIdLv.services.six, {
            subtitle: sec6Subtitle,
            boxes: [
                {
                title: sec6Box1Title,
                text: sec6Box1Text
                },
                {
                title: sec6Box2Title,
                text: sec6Box2Text
                },
                {
                title: sec6Box3Title,
                text: sec6Box3Text
                },
                {
                title: sec6Box4Title,
                text: sec6Box4Text
                },
            ]
        });
        res.redirect('/headquarters/lv-content-services/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - Self-Help Hub - LV
router.get('/lv-content-sh-hub/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Self-Help Hub LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.shHub.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.shHub.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.shHub.three});
        const sec4 = await PageSection.findOne({_id: sectionIdLv.shHub.four});

        if (req.params.input === "text") {
            res.render('admin/manage-content/lv-content-sh-hub-text', {
                locals, linksEN, socMedia, navEN, footerEN, logo, burger, bin, pen, modalAlert,
                sec1, sec2, sec3, sec4
            })        
        } else {
            res.render('admin/manage-content/lv-content-sh-hub-img', {locals, logo, sec1, sec2, sec3, sec4})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-sh-hub', async (req, res)=>{
    try {
        const { 
            sec1Title, sec1Text, sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box1Text, sec1Box2Text, sec1Box3Text,
            sec2Title, sec2Text, sec2Blog1, sec2Blog2, sec2Blog3, sec2Blog4, sec2Available,
            sec3Title, sec3Text, sec3Video1, sec3Video2, sec3Video3, sec3Video4, sec3Available,
            sec4Title, sec4Text, sec4Course1, sec4Course2, sec4Course3, sec4Course4, sec4Available
        } = req.body;
        
        //Checkboxes for clickable content
        let sec2AvailableBlog = "";
        if (!sec2Available) {
            sec2AvailableBlog = "links_not_available";
        } else {
            sec2AvailableBlog = "links_are_available";
        }

        let sec3AvailableVideo = "";
        if (!sec3Available) {
            sec3AvailableVideo = "links_not_available";
        } else {
            sec3AvailableVideo = "links_are_available";
        }

        let sec4AvailableCourse = "";
        if (!sec4Available) {
            sec4AvailableCourse = "links_not_available";
        } else {
            sec4AvailableCourse = "links_are_available";
        }

        // SELF - HELP HUB sec 1
        await PageSection.findByIdAndUpdate(sectionIdLv.shHub.one, {
            title: sec1Title,
            text: [sec1Text],
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                }
            ]
        });
        // SELF - HELP HUB sec 2 with blog ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdLv.shHub.two, {
            title: sec2Title,
            text: [sec2Text],
            boxes: [
                {
                link: sec2Blog1,
                },
                {
                link: sec2Blog2,
                },
                {
                link: sec2Blog3,
                },
                {
                link: sec2Blog4,
                },
            ],
            info: [sec2AvailableBlog],
        });
        // SELF - HELP HUB sec 3 with video ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdLv.shHub.three, {
            title: sec3Title,
            text: [sec3Text],
            boxes: [
                {
                link: sec3Video1,
                },
                {
                link: sec3Video2,
                },
                {
                link: sec3Video3,
                },
                {
                link: sec3Video4,
                },
            ],
            info: [sec3AvailableVideo],

        });
        // SELF - HELP HUB sec 3 with course ids saved in links
        await PageSection.findByIdAndUpdate(sectionIdLv.shHub.four, {
            title: sec4Title,
            text: [sec4Text],
            boxes: [
                {
                link: sec4Course1,
                },
                {
                link: sec4Course2,
                },
                {
                link: sec4Course3,
                },
                {
                link: sec4Course4,
                },
            ],
            info: [sec4AvailableCourse],
        });

        res.redirect('/headquarters/lv-content-sh-hub/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//Manage content - BECOME MENTOR - LV
router.get('/lv-content-become-mentor/:input', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Become mentor LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.three});


        if (req.params.input === "text") {
            res.render('admin/manage-content/lv-content-become-mentor-text', {locals, logo, modalAlert, sec1, sec2, sec3})
        } else {
            res.render('admin/manage-content/lv-content-become-mentor-img', {locals, logo, sec1, sec2, sec3})
        }
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-become-mentor', async (req, res)=>{
    try {
        const { 
            sec1Title, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, sec1Box7Title, sec1Box8Title, 
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, sec1Box7Text, sec1Box8Text,
            sec2Title, 
            sec2Box1Title, sec2Box2Title, sec2Box3Title, sec2Box1Text, sec2Box2Text, sec2Box3Text,
            sec3Title, 
            sec3Box1Title, sec3Box2Title, sec3Box3Title,
            sec3Box4Title, sec3Box5Title, sec3Box6Title, sec3Box4Text, sec3Box5Text, sec3Box6Text,
        } = req.body;
        
        // sec 1
        await PageSection.findByIdAndUpdate(sectionIdLv.becomeMentor.one, {
            title: sec1Title,
            boxes: [
                {
                title: sec1Box1Title,
                text: sec1Box1Text
                },
                {
                title: sec1Box2Title,
                text: sec1Box2Text
                },
                {
                title: sec1Box3Title,
                text: sec1Box3Text
                },
                                {
                title: sec1Box4Title,
                text: sec1Box4Text
                },
                {
                title: sec1Box5Title,
                text: sec1Box5Text
                },
                {
                title: sec1Box6Title,
                text: sec1Box6Text
                },
                {
                title: sec1Box7Title,
                text: sec1Box7Text
                },
                {
                title: sec1Box8Title,
                text: sec1Box8Text
                }
            ]
        });
        // sec 2
        await PageSection.findByIdAndUpdate(sectionIdLv.becomeMentor.two, {
            title: sec2Title,
            boxes: [
                {
                title: sec2Box1Title,
                text: sec2Box1Text
                },
                {
                title: sec2Box2Title,
                text: sec2Box2Text
                },
                {
                title: sec2Box3Title,
                text: sec2Box3Text
                }
            ]
        });
        // sec 3
        await PageSection.findByIdAndUpdate(sectionIdLv.becomeMentor.three, {
            title: sec3Title,
            boxes: [
                {
                title: sec3Box1Title,
                },
                {
                title: sec3Box2Title,
                },
                {
                title: sec3Box3Title,
                },
                {
                title: sec3Box4Title,
                text: sec3Box4Text
                },
                {
                title: sec3Box5Title,
                text: sec3Box5Text
                },
                {
                title: sec3Box6Title,
                text: sec3Box6Text
                }
            ]
        });

        res.redirect('/headquarters/lv-content-become-mentor/text?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//Manage content - ABOUT US - LV
router.get('/lv-content-about-us', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - About us LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.aboutUs});

        res.render('admin/manage-content/lv-content-about-us', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-about-us', async (req, res)=>{
    try {
        const { 
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdLv.aboutUs, {
            boxes: [
                {
                text: sec1Box1Text
                },
                {
                text: sec1Box2Text
                },
                {
                text: sec1Box3Text
                },
                {
                text: sec1Box4Text
                },
            ]
        });

        res.redirect('/headquarters/lv-content-about-us?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - PRIVACY POLICY - LV
router.get('/lv-content-privacy-policy', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Privacy Policy LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.privacyPolicy});

        res.render('admin/manage-content/lv-content-privacy-policy', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-privacy-policy', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdLv.privacyPolicy, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/lv-content-privacy-policy?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//Manage content - COOKIE POLICY - LV
router.get('/lv-content-cookie-policy', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Cookie Policy LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.cookiePolicy});

        res.render('admin/manage-content/lv-content-cookie-policy', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-cookie-policy', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdLv.cookiePolicy, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/lv-content-cookie-policy?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Manage content - TERMS OF SERVICE - LV
router.get('/lv-content-terms', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Terms of Service LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.terms});

        res.render('admin/manage-content/lv-content-terms', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-terms', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdLv.terms, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/lv-content-terms?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//Manage content - MENTOR TERMS OF SERVICE - LV
router.get('/lv-content-terms-mentor', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Manage content - Mentor Terms of Service LV",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "content_saved":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Page content has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.termsMentor});

        res.render('admin/manage-content/lv-content-terms-mentor', {locals, logo, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/lv-content-terms-mentor', async (req, res)=>{
    try {
        const { 
            sec1Subtitle, 
            sec1Box1Title, sec1Box2Title, sec1Box3Title, sec1Box4Title, sec1Box5Title, sec1Box6Title, 
            sec1Box7Title, sec1Box8Title, sec1Box9Title, sec1Box10Title, sec1Box11Title, sec1Box12Title, 
            sec1Box13Title, sec1Box14Title, sec1Box15Title, sec1Box16Title, sec1Box17Title, sec1Box18Title, 
            sec1Box19Title, sec1Box20Title, sec1Box21Title, sec1Box22Title, sec1Box23Title, sec1Box24Title, 
            sec1Box25Title, sec1Box26Title, sec1Box27Title, sec1Box28Title, sec1Box29Title, sec1Box30Title,
            sec1Box1Text, sec1Box2Text, sec1Box3Text, sec1Box4Text, sec1Box5Text, sec1Box6Text, 
            sec1Box7Text, sec1Box8Text, sec1Box9Text, sec1Box10Text, sec1Box11Text, sec1Box12Text, 
            sec1Box13Text, sec1Box14Text, sec1Box15Text, sec1Box16Text, sec1Box17Text, sec1Box18Text, 
            sec1Box19Text, sec1Box20Text, sec1Box21Text, sec1Box22Text, sec1Box23Text, sec1Box24Text, 
            sec1Box25Text, sec1Box26Text, sec1Box27Text, sec1Box28Text, sec1Box29Text, sec1Box30Text,
        } = req.body;
        
        await PageSection.findByIdAndUpdate(sectionIdLv.termsMentor, {
            subtitle: sec1Subtitle,
            boxes: [
                { title: sec1Box1Title, text: sec1Box1Text },
                { title: sec1Box2Title, text: sec1Box2Text },
                { title: sec1Box3Title, text: sec1Box3Text },
                { title: sec1Box4Title, text: sec1Box4Text },
                { title: sec1Box5Title, text: sec1Box5Text },
                { title: sec1Box6Title, text: sec1Box6Text },
                { title: sec1Box7Title, text: sec1Box7Text },
                { title: sec1Box8Title, text: sec1Box8Text },
                { title: sec1Box9Title, text: sec1Box9Text },
                { title: sec1Box10Title, text: sec1Box10Text },
                { title: sec1Box11Title, text: sec1Box11Text },
                { title: sec1Box12Title, text: sec1Box12Text },
                { title: sec1Box13Title, text: sec1Box13Text },
                { title: sec1Box14Title, text: sec1Box14Text },
                { title: sec1Box15Title, text: sec1Box15Text },
                { title: sec1Box16Title, text: sec1Box16Text },
                { title: sec1Box17Title, text: sec1Box17Text },
                { title: sec1Box18Title, text: sec1Box18Text },
                { title: sec1Box19Title, text: sec1Box19Text },
                { title: sec1Box20Title, text: sec1Box20Text },
                { title: sec1Box21Title, text: sec1Box21Text },
                { title: sec1Box22Title, text: sec1Box22Text },
                { title: sec1Box23Title, text: sec1Box23Text },
                { title: sec1Box24Title, text: sec1Box24Text },
                { title: sec1Box25Title, text: sec1Box25Text },
                { title: sec1Box26Title, text: sec1Box26Text },
                { title: sec1Box27Title, text: sec1Box27Text },
                { title: sec1Box28Title, text: sec1Box28Text },
                { title: sec1Box29Title, text: sec1Box29Text },
                { title: sec1Box30Title, text: sec1Box30Text },
            ]
        });

        res.redirect('/headquarters/lv-content-terms-mentor?alert=content_saved')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//----------------------------------------------------------------------------------------------------

//View all Mentors / Clients in a list
router.get('/view-all/:type', async (req, res) => {
    const locals = {
        lang: 'en',
        title: "All "+req.params.type+"s",
        description: routeDescriptionEN.main,
        css: "/css/style.css",
        js: "/js/script.js",
        type: ""
    };

    const perPage = 100;
    const page = parseInt(req.query.page) || 1;

    try {
        switch (req.params.type) {
            case "client":
                const totalClients = await Profile.countDocuments();
                const allClients = await Profile.find({})
                    .skip((page - 1) * perPage)
                    .limit(perPage);

                const userDataC = allClients.map(client => ({
                    _id: client._id || '',
                    fname: client.fname || '',
                    lname: client.lname || ''
                })).sort((a, b) => {
                    const lnameComparison = (a.lname || '').localeCompare(b.lname || '');
                    return lnameComparison !== 0 ? lnameComparison : (a.fname || '').localeCompare(b.fname || '');
                });

                locals.type = "clients";
                res.render('admin/view-all-users-list', {
                    locals,
                    logo, arrow,
                    userData: userDataC,
                    currentPage: page,
                    totalPages: Math.ceil(totalClients / perPage)
                });
                break;

            case "mentor":
                const totalMentors = await Mentor.countDocuments();
                const allMentors = await Mentor.find({})
                    .skip((page - 1) * perPage)
                    .limit(perPage);

                const userDataM = allMentors.map(mentor => ({
                    _id: mentor._id || '',
                    fname: mentor.fname || '',
                    lname: mentor.lname || ''
                })).sort((a, b) => {
                    const lnameComparison = (a.lname || '').localeCompare(b.lname || '');
                    return lnameComparison !== 0 ? lnameComparison : (a.fname || '').localeCompare(b.fname || '');
                });

                locals.type = "mentors";
                res.render('admin/view-all-users-list', {
                    locals,
                    logo, arrow,
                    userData: userDataM,
                    currentPage: page,
                    totalPages: Math.ceil(totalMentors / perPage)
                });
                break;

            default:
                res.redirect("/headquarters");
                break;
        }

    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});
//View MENTOR profile
router.get('/view-profile-mentors/:myMentorID', async (req, res)=>{
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "/js/script.js",
    }

    try {
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});
        let timeTable = [];

        if (myMentor && myMentor.timeTable) {
            // Filter out past dates and sort from latest to furthest
            timeTable = myMentor.timeTable
                .filter(date => new Date(date) > new Date())
                .sort((a, b) => new Date(a) - new Date(b));
        }
        locals.title = "M: "+myMentor.fname+" "+myMentor.lname;

        let allDms = []
        if (myMentor.dmAdmin) {
            const dmAdmin = await DmAdmin.findOne({_id: myMentor.dmAdmin});
            allDms = dmAdmin.dms
        }

        res.render('admin/view-mentor-profile', {
            locals, linksEN, socMedia, navEN, footerEN, month, 
            logo, burger, location, mail, person, attachment, starTwo, fillerIcons,
            myMentor, fillerIcons, timeTable, questions2025, allDms
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }

});
router.get('/view-profile-mentors-bookings/:myMentorID', async (req, res)=>{
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "/js/script.js",
    }
    try {
        const myProfile = await Mentor.findOne({_id: req.params.myMentorID});
        locals.title = "M: "+myProfile.fname+" "+myProfile.lname+" - Bookings";

        //----------
                // Find all bookings for this user
                const bookings = await Booking.find({
                    _id: { $in: myProfile.bookings }
                }).sort({ startTime: 1 }); // Sort by startTime in descending order startTime: -1
        
                // Format bookings data with User information
                const formattedBookings = await Promise.all(bookings.map(async (booking) => {
                    const date = new Date(booking.startTime);
                    // Find mentor document to get fname and lname
                    const profile = await Profile.findById(booking.user);
                    const bookingStatus = {
                        0: "Reply",
                        1: "Accepted",
                        2: "Canceled",
                        3: "Finished",
                        4: "Start"
                    }
                    // Check if current time is within 10 minutes of start time
                    const currentTime = new Date();
                    
                    let status;
                    if (currentTime >= new Date(date.getTime() - 10 * 60 * 1000) && currentTime <= new Date(date.getTime() + 60 * 60 * 1000)) {
                        status = bookingStatus[4]; // "Start" 10 minutes before and 60 minutes after
                    } else if (currentTime > new Date(date.getTime() + 60 * 60 * 1000)) {
                        status = bookingStatus[3]; // "Finished" status if 60 minutes after start time
                    } else {
                        status = bookingStatus[booking.status[0]]; // Original status logic
                    }
                    
                    return {
                        id: booking._id,
                        date: date,
                        time: date,
                        fname: profile.fname,
                        lname: profile.lname,
                        dm: booking.dm, 
                        rate: booking.rate[1],
                        mentor: booking.mentor,
                        topic: booking.topic,
                        meetLink: booking.meetLink,
                        status: status,// Get the first status from the array and convert to string
                    };
                }));
        
                //Pagination
                const perPage = 10;
                const page = parseInt(req.query.page) || 1;
        
                const totalPages = Math.ceil(formattedBookings.length / perPage);
                const start = (page - 1) * perPage;
                const end = start + perPage;
                const paginatedList = formattedBookings.slice(start, end);
        
        
                res.render('admin/view-mentor-bookings', {
                    locals, back, person, comment, star,
                    myProfile,
                    bookings: formattedBookings,
                    paginatedList, perPage, page, totalPages, arrow
                })
        //----------------------
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }


});
router.get('/view-profile-mentors-edit/:myMentorID', async (req, res)=>{
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "Profile information has been updated.",
            bt: "bt-blue-trans bt-round w160px"
    
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "mentor_info_update":
                locals.modalAlert.class = "modal";
                locals.modalAlert.title = "";
                locals.modalAlert.text = "Profile information has been updated.";
                locals.modalAlert.bt = "bt-blue-trans bt-round w160px"
                break;
            default:
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});
        locals.title = "M: "+myMentor.fname+" "+myMentor.lname;

        res.render('admin/view-mentor-profile-edit', {
            locals, linksEN, socMedia, navEN, footerEN, month, 
            logo, burger, back,
            myMentor, fillerIcons,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
router.post('/view-profile-mentors-edit/:myMentorID', async (req, res)=>{
    const myMentorID = req.params.myMentorID
    try {
        const {fname, lname, email, description, description2} = req.body;
      
        //Add to Profile Campaigns array  
        await Mentor.findByIdAndUpdate(myMentorID, {
            fname, lname, email, description, description2
        })
        
        res.redirect(`/headquarters/view-profile-mentors-edit/${req.params.myMentorID}?alert=mentor_info_update`)
      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//View CLIENT profile
router.get('/view-profile-clients/:myProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "#",
    }

    try {
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        locals.title = "C: "+myProfile.fname+" "+myProfile.lname;

        let allDms = []
        if (myProfile.dmAdmin) {
            const dmAdmin = await DmAdmin.findOne({_id: myProfile.dmAdmin});
            allDms = dmAdmin.dms
        }

        res.render('admin/view-client-profile', {
            locals, linksEN, socMedia, navEN, footerEN, month, 
            logo, burger, location, mail, person, fillerIcons, starTwo,
            myProfile, questions2025, allDms
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }

});
router.get('/view-profile-clients-bookings/:myProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "/js/script.js",
    }
    try {
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        locals.title = "C: "+myProfile.fname+" "+myProfile.lname+" - Bookings";

        // Find all bookings for this user
        const bookings = await Booking.find({
            _id: { $in: myProfile.bookings }
        }).sort({ startTime: 1 }); // Sort by startTime in descending order

        // Format bookings data with mentor information
        const formattedBookings = await Promise.all(bookings.map(async (booking) => {
            const date = new Date(booking.startTime);
            // Find mentor document to get fname and lname
            const mentor = await Mentor.findById(booking.mentor);
            const bookingStatus = {
                0: "Reply",
                1: "Accepted",
                2: "Canceled",
                3: "Finished",
                4: "Start",
            }

            // Check if current time is within 10 minutes of start time
            const currentTime = new Date();
            
            let status;
            if (currentTime >= new Date(date.getTime() - 10 * 60 * 1000) && currentTime <= new Date(date.getTime() + 60 * 60 * 1000)) {
                status = bookingStatus[4]; // "Start" 10 minutes before and 60 minutes after
            } else if (currentTime > new Date(date.getTime() + 60 * 60 * 1000)) {
                status = bookingStatus[3]; // "Finished" status if 60 minutes after start time
            } else {
                status = bookingStatus[booking.status[0]]; // Original status logic
            }

            return {
                id: booking._id,
                date: date,
                time: date,
                fname: mentor.fname,
                lname: mentor.lname,
                dm: booking.dm, 
                rate: booking.rate[0],
                mentor: booking.mentor,
                topic: booking.topic,
                meetLink: booking.meetLink,
                status: status,
            };
        }));


        //Pagination
        const perPage = 10;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(formattedBookings.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedList = formattedBookings.slice(start, end);

        res.render('admin/view-client-bookings', {
            locals, 
            back, person, comment, star,
            myProfile,
            bookings: formattedBookings,
            paginatedList, perPage, page, totalPages, arrow
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//DM to MENTOR
router.post('/dm/mentor/:myMentorID', async (req, res)=>{
    try {
        const { dmText } = req.body;
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});
        if (myMentor.dmAdmin) {
            // Push new DM to existing DmAdmin document, but keep max 10 messages
            const dmAdminDoc = await DmAdmin.findById(myMentor.dmAdmin);
            if (dmAdminDoc && dmAdminDoc.dms.length >= 10) {
                // Remove the oldest (first) message and add the new one
                dmAdminDoc.dms.shift();
                dmAdminDoc.dms.push({
                    type: 'admin',
                    dm: dmText,
                    createdAt: new Date(),
                });
                await dmAdminDoc.save();
            } else {
                await DmAdmin.findByIdAndUpdate(
                    myMentor.dmAdmin,
                    {
                        $push: {
                            dms: {
                                type: 'admin',
                                dm: dmText,
                                createdAt: new Date(),
                            }
                        }
                    }
                );
            }
        } else {
            // Create new DmAdmin document and assign its _id to myMentor.dmAdmin
            const dmAdmin = await DmAdmin.create({
                dms: [
                    {
                        type: 'admin',
                        dm: dmText,
                        createdAt: new Date(),
                    }
                ]
            });
            myMentor.dmAdmin = dmAdmin._id;
            await myMentor.save();
        }

        res.redirect(`/headquarters/view-profile-mentors/${myMentor._id}`)
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//DM to CLIENTS
router.post('/dm/client/:myProfileID', async (req, res)=>{
    try {
        const { dmText } = req.body;
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        if (myProfile.dmAdmin) {
            // Push new DM to existing DmAdmin document, but keep max 10 messages
            const dmAdminDoc = await DmAdmin.findById(myProfile.dmAdmin);
            if (dmAdminDoc && dmAdminDoc.dms.length >= 10) {
                // Remove the oldest (first) message and add the new one
                dmAdminDoc.dms.shift();
                dmAdminDoc.dms.push({
                    type: 'admin',
                    dm: dmText,
                    createdAt: new Date(),
                });
                await dmAdminDoc.save();
            } else {
                await DmAdmin.findByIdAndUpdate(
                    myProfile.dmAdmin,
                    {
                        $push: {
                            dms: {
                                type: 'admin',
                                dm: dmText,
                                createdAt: new Date(),
                            }
                        }
                    }
                );
            }
        } else {
            // Create new DmAdmin document and assign its _id to myProfile.dmAdmin
            const dmAdmin = await DmAdmin.create({
                dms: [
                    {
                        type: 'admin',
                        dm: dmText,
                        createdAt: new Date(),
                    }
                ]
            });
            myProfile.dmAdmin = dmAdmin._id;
            await myProfile.save();
        }

        res.redirect(`/headquarters/view-profile-clients/${myProfile._id}`)
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

//Announcements for MENTORS and CLIENTS
router.post('/announcement/:type', async (req, res)=>{
    try {
        const { announcementC, announcementM } = req.body;

        switch (req.params.type) {
            case "mentors":
                await Announcement.findByIdAndUpdate(announcements.forMentors, {
                    text: announcementM
                });
                break;
            case "clients":
                await Announcement.findByIdAndUpdate(announcements.forClients, {
                    text: announcementC
                });
                break;
            default:
                break;
        }
        
        res.redirect('/headquarters')
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// -------------------------------------------------------------------------------------------


async function updateDBdocument() {
    const id = "68668130d81303a918cfc532"
    await PageSection.findByIdAndUpdate(id, {
        boxes: [
            { title: "", text: "" },
            { title: "", text: "" },            
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },            
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },            
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },
            { title: "", text: "" },           
        ]
    })
}
//updateDBdocument()

module.exports = router;



/* PageSection.insertMany({
    idTitle: "SERVICES-sec1-en",
    title: "A place for having meaningful conversations, receiving peer support and being understood.",
    subtitle: "What do we talk about?",
    text: [""],
    imgBg: "",
    img: [],
    boxes: [
        {
        icon: "",
        title: "",
        text: "",
        bt: "",
        link: ""
        },
    ],
    info: [''],
}) */
