const express = require('express');
const router = express.Router();
const {routeDescriptionLV} = require('../../public/js/route-description');
//Schemas
const Topic = require('../models/Topic');
const PageSection = require('../models/PageSection');
const Content = require('../models/Content');
const Blog = require('../models/Blog');
const ProductVideo = require('../models/ProductVideo');
const ProductCourse = require('../models/ProductCourse');
//
const {logo, burger, arrow, check, hand, fillerIcons} = require('../../public/svg');
const {linksLV, navLV, footerLV, socMedia} = require('../links');
const {sectionIdEn, sectionIdLv} = require('../../public/js/pageSectionIds');
//
const profileRoutes = require('./routes-lv-profile');
const mentorRoutes = require('./routes-lv-mentor');
const blogRoutes = require('./routes-lv-blog');
const shopRoutes = require('./routes-lv-shop');

// Kopētie no routes-en.js
const bcrypt = require('bcrypt');



//const {linksEN, socMedia, navEN, footerEN} = require('../links');

const Statistics = require('../models/Statistics');
const {statisticDocuments} = require('../../public/js/statistics-document-ids');

const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
const Stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { countries } = require('countries-list');
//... kopējuma beigas
//-----------------------------------------------------------------
// Middleware to set Latvian layout
router.use((req, res, next) => {
    res.locals.navLV = navLV;
    res.locals.linksLV = linksLV;
    res.locals.footerLV = footerLV;
    res.locals.layout = 'layouts/layout-latvian';
    next();
});
//-----------------------------------------------------------------Routes for /lv...

router.use('/profile', profileRoutes); //Profile routes
router.use('/mentor', mentorRoutes); //Mentor routes
router.use('/blog', blogRoutes); //Blog routes
router.use('/shop', shopRoutes); //Shop routes

// REGISTER USER
router.get('/register-user', async (req, res)=>{
    const locals = {
        title: "Reģistrēt lietotāju",
        description: routeDescriptionLV.main,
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
            case 'agree_terms':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Lai turpinātu, lūdzu, piekrīti Pakalpojumu sniegšanas noteikumiem un Privātuma politikai.";
                break;
            case '18':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Tev jābūt vismaz 18 gadus vecam.";
                break;
            case 'invalid_email':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Šī e-pasta adrese jau ir reģistrēta.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const countryList = Object.values(countries).map(c => c.name).sort();
        const sec1 = await PageSection.findOne({_id: sectionIdEn.signUp});

        res.render('latvian/register-user-new', {
            locals, modalAlert, countryList, sec1
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// REGISTER USER - post
router.post('/register-user', async(req, res)=>{
    try {
        if (req.body.input_11_gps && req.body.input_11_gps.trim() !== '') {
            // It's a bot — either drop request or pretend success
            return res.redirect(`/lv/login/0`);
        }
        //Check if agrees to Terms of Services
        const { agree } = req.body;
        if (!agree) {
            return res.redirect("/lv/register-user?alert=agree_terms");
        }
        // Check if email already exists in Profile database
        const existingProfile = await Profile.findOne({ email: req.body.email });
        if (existingProfile) {
            return res.redirect("/lv/register-user?alert=invalid_email");
        }
        // Create the user with an email token
        const {fname, lname, email, phone, password, location, birthD} = req.body;

        // Validate password requirements
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            res.redirect("/")
        }

        // Validate age (must be at least 18)
        const birthDate = new Date(birthD);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < 18) {
            return res.redirect("/lv/register-user?alert=18");
        }
        
        const token = crypto.randomBytes(32).toString('hex'); 

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const profile = await Profile.create({
            fname, lname, email, phone, password: hashedPassword, location, birthD,
            emailToken: token,
            isVerified: false,
        });
        // Set cookies
        res.cookie('userId', profile._id, {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });
        res.cookie('userType', "client", {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });

        // Setup Nodemailer and send verification email -------------
        const verifyLink = `${process.env.BASE_URL}/lv/verify/${token}`;
        const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        });

        await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Gandrīz gatavs! Verificējiet savu kontu',
        html: `
            <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                <h3 style="margin: 40px 0 20px 0;">Sveiki, ${fname} ${lname}!</h3>
                <p style="color: #383838; margin: 20px 0;">Laipni lūdzam TalkingJet! Mēs priecājamies Tevi uzņemt mūsu kopienā. Lai pabeigtu reģistrāciju un piekļūtu visām lieliskajām funkcijas, mums tikai jāapstiprina Tavs e-pasts. <br>Lūdzu, noklikšķini uz tālāk norādītās saites, lai verificētu savu kontu:</p>
                <a href="${verifyLink}"><h3 style="color: #041c94; margin: 20px 0;">Verifikācijas saite</h3></a>
                <p style="color: #383838; margin: 20px 0;">Ja nereģistrēji kontu pie mums, neuztraucies — vienkārši ignorē šo e-pastu, un Tavs konts netiks izveidots. <br>Gaidīsim Tevi ciemos!</p>
                <p style="color: #383838; margin: 20px 0 0 0;">Ar cieņu, <br>TalkingJet komanda</p>
                <a href="https://www.talkingjet.com/"><p style="color: #041c94; margin: 10px 0px 40px 0px;">www.talkingjet.com</p></a>
            </div>
            `        
        });
        //------------------------
        //Add to statistics
        const clientDoc = await Statistics.findOne({_id: statisticDocuments.clientsAmount});
        clientDoc.amount = clientDoc.amount + 1;
        await clientDoc.save();

        res.redirect(`/lv/profile/sign-up/${profile._id}`); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// Verification Route
router.get('/verify/:token', async (req, res) => {
    try {
        const user = await Profile.findOne({ emailToken: req.params.token });
        if (!user) return res.render('verify-error');
    
        user.isVerified = true;
        user.emailToken = undefined;
        await user.save();
        
        // Set cookies
        res.cookie('userId', user._id, {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });
        res.cookie('userType', "client", {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });

        res.redirect(`/lv/profile/${user._id}`); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// REGISTER USER from MENTOR
router.get('/register-client-from-mentor', async (req, res)=>{
    const locals = {
        title: "Reģistrēt lietotāju",
        description: routeDescriptionLV.main,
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
            case 'agree_terms':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Lai turpinātu, lūdzu, piekrīti Pakalpojumu sniegšanas noteikumiem un Privātuma politikai.";
                break;
            case '18':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Tev jābūt vismaz 18 gadus vecam.";
                break;
            case 'invalid_email':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Šī e-pasta adrese jau ir reģistrēta.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const countryList = Object.values(countries).map(c => c.name).sort();
        const myMentor = await Mentor.findOne({_id: req.cookies.userId});
        const sec1 = await PageSection.findOne({_id: sectionIdEn.signUp});
    
        res.render('latvian/register-user-from-mentor-profile', {
            locals, modalAlert, countryList, myMentor, sec1
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }

});
// REGISTER USER from MENTOR - post
router.post('/register-client-from-mentor', async(req, res)=>{
    try {
        //Check if agrees to Terms of Services
        const { agree } = req.body;
        if (!agree) {
            return res.redirect("/lv/register-client-from-mentor?alert=agree_terms");
        }
        // Check if email already exists in Profile database
        const existingProfile = await Profile.findOne({ email: req.body.email });
        if (existingProfile) {
            return res.redirect("/lv/register-client-from-mentor?alert=invalid_email");
        }
        // Create the user with an email token
        const {fname, lname, email, phone, password, location, birthD} = req.body;

        // Validate password requirements
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            res.redirect("/")
        }

        // Validate age (must be at least 18)
        const birthDate = new Date(birthD);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < 18) {
            return res.redirect("/lv/register-client-from-mentor?alert=18");
        }
        
        const token = crypto.randomBytes(32).toString('hex'); 

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const profile = await Profile.create({
            fname, lname, email, phone, password: hashedPassword, location, birthD,
            mentorid: req.cookies.userId,
            emailToken: token,
            isVerified: false,
        });

        //Add Profile id to Mentor
        await Mentor.findByIdAndUpdate(req.cookies.userId, {
            userid: profile._id
        })

        // Set cookies
        res.cookie('userId', profile._id, {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });
        res.cookie('userType', "client", {
            maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
        });

        // Setup Nodemailer and send verification email -------------
        const verifyLink = `${process.env.BASE_URL}/lv/verify/${token}`;
        const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        });

        await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Gandrīz gatavs! Verificējiet savu kontu',
        html: `
            <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                <h3 style="margin: 40px 0 20px 0;">Sveiki, ${fname} ${lname}!</h3>
                <p style="color: #383838; margin: 20px 0;">Laipni lūdzam TalkingJet! Mēs priecājamies Tevi uzņemt mūsu kopienā. Lai pabeigtu reģistrāciju un piekļūtu visām lieliskajām funkcijas, mums tikai jāapstiprina Tavs e-pasts. <br>Lūdzu, noklikšķini uz tālāk norādītās saites, lai verificētu savu kontu:</p>
                <a href="${verifyLink}"><h3 style="color: #041c94; margin: 20px 0;">Verifikācijas saite</h3></a>
                <p style="color: #383838; margin: 20px 0;">Ja nereģistrēji kontu pie mums, neuztraucies — vienkārši ignorē šo e-pastu, un Tavs konts netiks izveidots. <br>Gaidīsim Tevi ciemos!</p>
                <p style="color: #383838; margin: 20px 0 0 0;">Ar cieņu, <br>TalkingJet komanda</p>
                <a href="https://www.talkingjet.com/"><p style="color: #041c94; margin: 10px 0px 40px 0px;">www.talkingjet.com</p></a>
            </div>
            `        
        });
        //------------------------
        //Add to statistics
        const clientDoc = await Statistics.findOne({_id: statisticDocuments.clientsAmount});
        clientDoc.amount = clientDoc.amount + 1;
        await clientDoc.save();

        res.redirect(`/lv/profile/sign-up/${profile._id}`); 
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//------------------------------------------------
// LOGIN
router.get('/login/:alert', (req, res)=>{
    const locals = {
        title: "Ienākt",
        description: routeDescriptionLV.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alert4client: "",
        alert4mentor: "",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            //CLIENT
            case 'passwords_dont_match_client':
                locals.alert4client = "Nav atrasta atbilstība";
                break;
            case 'password_reset_no_match':
                modalAlert.class = "modal";
                modalAlert.title = "Nav atrasta atbilstība";
                modalAlert.text = "Pārbaudiet, vai neesat ievadījis nepareizu e-pasta adresi vai reģistrējies ar Google kontu.";
                break;
            case 'password_reset_client':
                modalAlert.class = "modal";
                modalAlert.title = "Veiksmīgi!";
                modalAlert.text = "Jūsu parole ir atiestatīta.";
                break;
            case 'password_reset_client_link':
                modalAlert.class = "modal";
                modalAlert.title = "Saite uz epastu.";
                modalAlert.text = "Saite ir nosūtīta uz Tavu e-pastu. Tā būs aktīva 1 stundu. Pārbaudi arī surogātpasta mapi.";
                break;
            //MENTOR
            case 'passwords_dont_match_mentor':
                locals.alert4mentor = "Nav atrasta atbilstība";
                break;
            case 'password_reset_mentor':
                modalAlert.class = "modal";
                modalAlert.title = "Veiksmīgi!";
                modalAlert.text = "Jūsu parole ir atiestatīta.";
                break;
            case 'password_reset_mentor_link':
                modalAlert.class = "modal";
                modalAlert.title = "Saite uz epastu.";
                modalAlert.text = "Saite ir nosūtīta uz Tavu e-pastu. Tā būs aktīva 1 stundu. Pārbaudi arī surogātpasta mapi.";
                break;
            //Account deleted
            case 'account_deleted_client':
                locals.alert4client = "Konts ir dzēsts.";
                break;
            case 'account_deleted_mentor':
                locals.alert4mentor = "Konts ir dzēsts.";
                break;
            default:
                locals.alert4client = "";
                break;
        }
    }

    res.clearCookie('userId');
    res.clearCookie('userType');
    
    res.render('latvian/login', {locals, modalAlert,})
});
//LOGIN post
router.post('/login', async function (req, res) {
    try {
      const {emailC, passwordC} = req.body;
      const profile = await Profile.findOne({email: emailC});

      if(!profile || !profile.password) { //If the profile does not exist or password in DB does not exist
        res.redirect("/lv/login/0?alert=passwords_dont_match_client")
      } else if (profile.active && profile.active[0] === 1000) {
        res.redirect("/lv/login/0?alert=account_deleted_client");
      } else { //If the profile exists, check if the password matches
        
        const isMatch = await bcrypt.compare(passwordC, profile.password);
        if(isMatch) { //Email matches with password
            // Set cookies
            res.cookie('userId', profile._id, {
                maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
            });
            res.cookie('userType', "client", {
                maxAge: 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
            });
            
            res.redirect('/lv/profile/'+profile._id); 
        } else {
            res.redirect("/lv/login/0?alert=passwords_dont_match_client")
        }
      }
    } catch (error) {
      console.log(error);
      res.redirect("/error")
    }
});
//----------------------------------------------- RESET PASSWORD
//Forgot Password POST
router.post('/forgot-password/:type', async function (req, res) {
    try {
        const { email } = req.body;
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = Date.now() + 3600000; // Token valid for 1 hour

        switch(req.params.type) {
            case "client":
                const client = await Profile.findOne({ email });
                if (!client || !client.password) {
                    return res.redirect("/lv/login/0?alert=password_reset_no_match");
                }
                client.passToken.resetToken = resetToken;
                client.passToken.resetTokenExpiry = resetTokenExpiry;
                await client.save();
                break;

            case "mentor":
                const mentor = await Mentor.findOne({ email });
                if (!mentor || !mentor.password) {
                    return res.redirect("/lv/login/0?alert=password_reset_no_match");
                }
                mentor.passToken.resetToken = resetToken;
                mentor.passToken.resetTokenExpiry = resetTokenExpiry;
                await mentor.save();
                break;

            default:
                return res.redirect("/lv/login/0?alert=password_reset_no_match");
            }

        // Setup email transporter
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        // Create reset link
        const resetLink = `${process.env.BASE_URL}/lv/reset-password/${resetToken}?type=${req.params.type}`;

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Paroles atiestatīšanas pieprasījums',
            html: `
                <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838; text-align: center;">
                    <h3 style="margin: 60px 0 20px 0;">Jūs pieprasījāt paroles atiestatīšanu vietnei TalkingJet</h3>
                    <p style="margin: 20px 0;">Noklikšķiniet šo <a href="${resetLink}">saiti</a> lai atiestatītu paroli.</p>
                    <p style="margin: 20px 0;">Šī saite ir derīga 1 stundu.</p>
                    <p style="margin: 20px 0 60px 0;">Ja jūs to nepieprasījāt, lūdzu, ignorējiet šo e-pastu.</p>
                </div>
            `
        });

        res.redirect("/lv/login/0?alert=password_reset_client_link");
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//RESET PASSWORD
router.get('/reset-password/:token', (req, res)=>{
    const locals = {
        title: "Atiestatīt paroli",
        description: routeDescriptionLV.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        token: req.params.token,
        type: req.query.type || 'client' // Default to client if type not specified
    }

    switch (req.query.alert) {
        case 'passwords_dont_match':
            locals.alertText = "Paroles nesakrīt. Lūdzu, mēģiniet vēlreiz.";
            break;
        case 'invalid_token':
            locals.alertText = "Nederīga saite vai beidzies tās derīguma termiņš. Lūdzu, pieprasiet jaunu paroles atiestatīšanu.";
            break;
        case 'token_expired':
            locals.alertText = "Atiestatīšanas saites derīguma termiņš ir beidzies. Lūdzu, pieprasiet jaunu paroles atiestatīšanu.";
            break;
        case 'passwords_reset_unsuccessful':
            locals.alertText = "Paroles atiestatīšana neizdevās.";
            break;

        default:
            locals.alertText = "";
            break;
    }
    res.render('latvian/reset-password', {locals})
});
//RESET PASSWORD - POST
router.post('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { type } = req.query;
        const { password1, password2 } = req.body;
        let password;

        if (password1 === password2) {
            // Hash the new password
            const salt = await bcrypt.genSalt(10);
            password = await bcrypt.hash(password1, salt);
        } else {
            return res.redirect(`/lv/reset-password/${token}?type=${type}&alert=passwords_dont_match`);
        }

        switch (type) {
            case "client":
                const client = await Profile.findOne({ "passToken.resetToken": token });
                if (!client) {
                    return res.redirect(`/lv/reset-password/${token}?type=${type}&alert=passwords_reset_unsuccessful`);
                }
                // Update password and clear reset token
                client.password = password;
                client.passToken.resetToken = null;
                client.passToken.expiresAt = null;
                await client.save();
                return res.redirect("/lv/login/0?alert=password_reset_client");
            case "mentor":
                const mentor = await Mentor.findOne({ "passToken.resetToken": token });
                if (!mentor) {
                    return res.redirect(`/lv/reset-password/${token}?type=${type}&alert=passwords_reset_unsuccessful`);
                }
                // Update password and clear reset token
                mentor.password = password;
                mentor.passToken.resetToken = null;
                mentor.passToken.expiresAt = null;
                await mentor.save();
                return res.redirect("/lv/login/0?alert=password_reset_mentor");
                break;
            default:
                return res.redirect(`/lv/reset-password/${token}?type=${type}&alert=passwords_reset_unsuccessful`);
            }
    } catch (error) {
        console.log(error);
        res.redirect("/error");
    }
});

// ------------------------------- INFO PAGES

// LV - Index
router.get('/', async (req, res)=>{
    const locals = {
        currentPath: "/lv"+req.path, //for NAV
        lang: 'lv',
        title: "Talking Jet",
        description: routeDescriptionLV.index,
        css: "/css/style-index-new.css",
        js: "/js/script.js",
    }
    const sec1 = await PageSection.findOne({_id: sectionIdLv.home.one});
    const sec2 = await PageSection.findOne({_id: sectionIdLv.home.two});
    const sec3 = await PageSection.findOne({_id: sectionIdLv.home.three});
    const sec4 = await PageSection.findOne({_id: sectionIdLv.home.four});

    const topics = await Topic.find({}, 'title findTitle');
    const titles = topics.map(topic => ({
        title: topic.title,
        findTitle: topic.findTitle
    }));

    res.render('index-lv', {
        layout: 'layouts/layout-latvian-parallax',
        locals, titles, arrow, sec1, sec2, sec3, sec4})
});
// SERVICES
router.get('/services', async (req, res)=>{
    const locals = {
        currentPath: "/lv"+req.path, //for NAV
        lang: 'lv',
        title: "Servisi",
        description: routeDescriptionLV.services,
        css: "/css/style-info.css",
        js: "/js/script.js",
    }
    const sec1 = await PageSection.findOne({_id: sectionIdLv.services.one});
    const sec2 = await PageSection.findOne({_id: sectionIdLv.services.two});
    const sec3 = await PageSection.findOne({_id: sectionIdLv.services.three});
    const sec4 = await PageSection.findOne({_id: sectionIdLv.services.four});
    const sec6 = await PageSection.findOne({_id: sectionIdLv.services.six});

    res.render('latvian/services', {
        layout: 'layouts/layout-latvian-parallax',
        locals, check, arrow, sec1, sec2, sec3, sec4, sec6
    })
});
//SERVICES bt book
router.get('/services-bt-book', async (req, res)=>{
    try {
        switch (req.cookies.userType) {
            case 'client':
                return res.redirect(`/lv/profile/${req.cookies.userId}`)
            case 'mentor':
                return res.redirect(`/lv/mentor/${req.cookies.userId}`)
            default:
                return res.redirect("/lv/login/0")
        }
    } catch (error) {
        console.log(error);
        res.redirect("/lv/login/0")
    }
});
// SELF-HELP HUB
router.get('/self-help-hub', async (req, res)=>{
    const locals = {
        currentPath: "/lv"+req.path, //for NAV
        lang: 'lv',
        title: "Self-help hub",
        description: routeDescriptionLV.shHub,
        css: "/css/style-info.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.shHub.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.shHub.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.shHub.three});
        const sec4 = await PageSection.findOne({_id: sectionIdLv.shHub.four});
    
        const content = await Content.findOne({_id: "6836e5cfc510351136cd4268"});

        //Blog list
        let boxesList = [];
        sec2.boxes.forEach(object => {
            boxesList.push(object.link);
        });
        const blogListIDs = boxesList;
        const blogList = await Promise.all(
            blogListIDs.map(async (blogId) => {
                const blog = await Blog.findOne({_id: blogId});
                return [blog._id, blog.title, blog.summary, blog.imgMain,];
            })
        );
        //video list
        let boxesListVideos = [];
        sec3.boxes.forEach(object => {
            boxesListVideos.push(object.link);
        });
        const videoListIDs = boxesListVideos;
        const videoList = await Promise.all(
            videoListIDs.map(async (videoId) => {
                const video = await ProductVideo.findOne({_id: videoId});
                return [video._id, video.title, video.summary, video.imgMain];
            })
        );
        //course list
        let boxesListCourses = [];
        sec4.boxes.forEach(object => {
            boxesListCourses.push(object.link);
        });
        const courseListIDs = boxesListCourses;
        const courseList = await Promise.all(
            courseListIDs.map(async (courseId) => {
                const course = await ProductCourse.findOne({_id: courseId});
                return [course._id, course.title, course.summary, course.author, course.price, course.imgMain];
            })
        );

        const defaultImg = "/img/img-default-1.jpeg"

        res.render('latvian/self-help-hub', {
            locals, sec1, sec2, sec3, sec4,
            content, defaultImg,
            blogList, videoList, courseList,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// BECOME MENTOR
router.get('/become-mentor', async (req, res)=>{
    const locals = {
        currentPath: "/lv"+req.path, //for NAV
        lang: 'lv',
        title: "Kļūt par mentoru",
        description: routeDescriptionLV.shHub,
        css: "/css/style-info.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.one});
        const sec2 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.two});
        const sec3 = await PageSection.findOne({_id: sectionIdLv.becomeMentor.three});
    
        const defaultImg = "/img/img-default-1.jpeg"

        res.render('latvian/become-mentor', {
            locals, fillerIcons, arrow, sec1, sec2, sec3,
            defaultImg,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// About Us
router.get('/about-us', async (req, res)=>{
    const locals = {
        lang: 'lv',
        title: "Par mums",
        description: routeDescriptionLV.main,
        css: "/css/style-about-us.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "contact_form":
                modalAlert.class = "modal";
                modalAlert.title = "Paldies par ziņu!";
                modalAlert.text = "Mēs ar Jums sazināsimies, cik drīz vien iespējams.";
                break;
            default:
                break;
        }
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.aboutUs});
        res.render('latvian/about-us', {
            locals, modalAlert, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")

    }
});
// Privacy Policy
router.get('/privacy-policy', async (req, res)=>{
    const locals = {
        lang: 'lv',
        title: "Privātuma politika",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.privacyPolicy});
        res.render('latvian/privacy-policy', {
            locals, sec1
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// Cookie Policy
router.get('/cookie-policy', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Sīkfailu politika",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.cookiePolicy});
        res.render('latvian/cookie-policy', {
            locals, sec1        
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// Terms of Service
router.get('/terms', async (req, res)=>{
    const locals = {
        lang: 'lv',
        title: "Lietošanas noteikumi",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.terms});
        res.render('latvian/terms', {locals, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
// Terms of Service for Mentor
router.get('/terms-mentor', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Mentora lietošanas noteikumi",
        description: routeDescriptionLV.main,
        css: "/css/style.css",
        js: "/js/script.js",
    }
    try {
        const sec1 = await PageSection.findOne({_id: sectionIdLv.termsMentor});
        res.render('latvian/terms-mentor', {locals, sec1})
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});

module.exports = router;