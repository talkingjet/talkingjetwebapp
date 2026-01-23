const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
const {month, eu_lang} = require('../links');
const {back, location, person, hand, settings, cookie, bin, attachment, fillerIcons, comment, star, starTwo, arrow} = require('../../public/svg');
const {mentorTopics} = require('../../public/js/mentor-topics');
const {questions2025} = require('../../public/js/signUpQa');
const { countries } = require('countries-list');
const ISO6391 = require('iso-639-1'); //language names and codes
const {sectionIdEn} = require('../../public/js/pageSectionIds');

const Mentor = require('../models/Mentor');
const Booking = require('../models/Booking');
const Profile = require('../models/Profile');
const DmAdmin = require('../models/DmAdmin');
const PageSection = require('../models/PageSection');

const Topic = require('../models/Topic');
const Statistics = require('../models/Statistics');
const {statisticDocuments} = require('../../public/js/statistics-document-ids');

const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');


//----------------------------------------------/mentor
//----------------------------------------------
// REGISTER USER
router.get('/register-mentor', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Register mentor",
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
            case 'agree_terms':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Please agree to the Terms of Service and Privacy Policy to continue.";
                break;
            case '18':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "You must be at least 18 years old.";
                break;
            case 'invalid_email':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "This email is already registered.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        if (req.body.input_11_gps && req.body.input_11_gps.trim() !== '') {
            // It's a bot — either drop request or pretend success
            return res.redirect(`/en/login/0`);
        }
        const countryList = Object.values(countries).map(c => c.name).sort();
        let languages = ISO6391.getAllNames();
        const sec1 = await PageSection.findOne({_id: sectionIdEn.signUp});

        res.render('english/profile/mentor/register-mentor', {
            locals, modalAlert,  
            countryList, eu_lang, sec1
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// REGISTER USER - post
router.post('/register-mentor', async(req, res)=>{
    try {
        //Check if agrees to Terms of Services
        const { agree } = req.body;
        if (!agree) {
            return res.redirect("/en/mentor/register-mentor?alert=agree_terms");
        }
        // Check if email already exists in Profile database
        const existingProfile = await Mentor.findOne({ email: req.body.email });
        if (existingProfile) {
            return res.redirect("/en/mentor/register-mentor?alert=invalid_email");
        }

        // Create the user with an email token
        const {fname, lname, email, phone, password, location, language1, language2, language3, birthD} = req.body;
        const language = [language1, language2, language3].filter(l => l && l.length > 0);

        let languages = [];

        if (Array.isArray(language)) {
        languages = language.map(l => ISO6391.getCode(l));
        } else if (language) {
        languages = [ISO6391.getCode(language)];
        }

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
            return res.redirect("/en/mentor/register-mentor?alert=18");
        }
        
        const token = crypto.randomBytes(32).toString('hex'); 

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const mentor = await Mentor.create({
            fname, lname, email, phone, password: hashedPassword, location, language:languages, birthD,
            active: [0, new Date()],
            emailToken: token,
            isVerified: false,
        });

        // Set cookies
        res.cookie('userId', mentor._id, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "mentor", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        // Setup Nodemailer and send verification email -------------
        const verifyLink = `${process.env.BASE_URL}/en/mentor/verify/${token}`;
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
        subject: 'Almost There! Verify Your Account',
        html: `
            <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                <h3 style="margin: 40px 0 20px 0;">Hi ${fname} ${lname},</h3>
                <p style="color: #383838; margin: 20px 0;">Welcome to TalkingJet! We're thrilled to have you as part of our community. To complete your registration and unlock all the awesome features, we just need to verify your email. <br>Please click the link below to verify your account:</p>
                <a href="${verifyLink}"><h3 style="color: #041c94; margin: 20px 0;">Verification Link</h3></a>
                <p style="color: #383838; margin: 20px 0;">If you didn't sign up for an account with us, no worries—just ignore this email, and your account won't be created. <br>Looking forward to having you with us!</p>
                <p style="color: #383838; margin: 20px 0 0 0;">Best, <br>The TalkingJet Team</p>
                <a href="https://www.talkingjet.com/"><p style="color: #041c94; margin: 10px 0px 40px 0px;">www.talkingjet.com</p></a>
            </div>
            ` 
        });
        //------------------------
        //Add to statistics
        const mentorDoc = await Statistics.findOne({_id: statisticDocuments.mentorAmount});
        mentorDoc.amount = mentorDoc.amount + 1;
        await mentorDoc.save();

        res.redirect(`/en/mentor/register-set-topics`); 
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// REGISTER USER step 2 - SET TOPICS
router.get('/register-set-topics', async(req, res)=>{
    const locals = {
        myMentorID: req.cookies.userId,
        lang: 'en',
        title: "Set mentoring topics",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    try {
        const myMentor = await Mentor.findOne({_id: locals.myMentorID});

        const topics = await Topic.find({}, 'title'); // only fetch titles
        const titles = topics.map(topic => topic.title); 

        res.render('english/profile/mentor/register-mentor-set-topics', {
            locals, myMentor, titles, mentorTopics
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// SET TOPICS
router.get('/set-topics', async(req, res)=>{
    const locals = {
        myMentorID: req.cookies.userId,
        lang: 'en',
        title: "Set mentoring topics",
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
            case 'info_update':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Profile information has been updated.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: locals.myMentorID});

        const topics = await Topic.find({}, 'title'); // only fetch titles
        const titles = topics.map(topic => topic.title); 

        res.render('english/profile/mentor/mentor-settings-set-topics', {
            locals, modalAlert, myMentor, titles, mentorTopics, back
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// REGISTER USER step 2 - SET TOPICS post
router.post('/set-topics', async(req, res)=>{
    try {
        const myMentorID = req.cookies.userId
        const {topicOther1, topicOther2, topicOther3, selectedTopics} = req.body
        const mentorTopicsMain = []

        // Handle selected topics from checkboxes
        if (selectedTopics) {
            // Convert to array if single value
            const selectedTopicsArray = Array.isArray(selectedTopics) ? selectedTopics : [selectedTopics];
            
            // Get all topics from database
            const allTopics = await Topic.find({});
            
            // Process each topic
            for (const topic of allTopics) {
                if (selectedTopicsArray.includes(topic.title)) {
                    // Add to mentor's main topics
                    mentorTopicsMain.push(topic.title);
                    
                    // Add mentor to topic's mentorId if not already present
                    if (!topic.mentorId?.includes(myMentorID)) {
                        await Topic.findByIdAndUpdate(topic._id, {
                            $push: { mentorId: myMentorID }
                        });
                    }
                } else {
                    // Remove mentor from topic's mentorId if present
                    if (topic.mentorId?.includes(myMentorID)) {
                        await Topic.findByIdAndUpdate(topic._id, {
                            $pull: { mentorId: myMentorID }
                        });
                    }
                }
            }
        }

        // Collect non-empty other topics
        let mentorTopicsOthers = []
        if (topicOther1?.trim()) mentorTopicsOthers.push(topicOther1.trim().toUpperCase())
        if (topicOther2?.trim()) mentorTopicsOthers.push(topicOther2.trim().toUpperCase())
        if (topicOther3?.trim()) mentorTopicsOthers.push(topicOther3.trim().toUpperCase())

        // Update mentor's topics
        await Mentor.findByIdAndUpdate(myMentorID, {
            topics: {
                main: mentorTopicsMain,
                others: mentorTopicsOthers
            },
        })

        if (req.query.redirect === "redirect_settings") {
            return res.redirect('/en/mentor/set-topics?alert=info_update')
        }

        res.redirect(`/en/mentor/sign-up-qa`); 
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// Verification Route
router.get('/verify/:token', async (req, res) => {
    try {
        const user = await Mentor.findOne({ emailToken: req.params.token });
        if (!user) return res.render('/');
    
        user.isVerified = true;
        user.emailToken = undefined;
        await user.save();

        // Set cookies
        res.cookie('userId', user._id, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "mentor", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        
        res.redirect(`/en/mentor/${user._id}`); 
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});

//REGISTER USER step 3 - QA
router.get('/sign-up-qa', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.myMentorID,
        lang: 'en',
        title: "Sign up step 3",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "#",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case 'user_veto':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
  
    res.render('english/profile/mentor/mentor-sign-up-complete', {
        locals, back, location, person, hand, cookie, bin,
        questions2025, modalAlert
    })
});
//REGISTER USER step 3 - QA -post
router.post('/sign-up-qa', async (req, res)=>{
    try {
        const {question1, question2, question3, question4, question5, question6, question7} = req.body;
        const qa2025 = [question1, question2, question3, question4, question5, question6, question7];
        
        // Check if all answers are the last option for each question
        const allSevere = qa2025.every((answer, idx) => 
            answer === questions2025[idx].options[questions2025[idx].options.length - 1]
        );
        

        if (allSevere) {
            //Add to Profile Campaigns array  
            await Mentor.findByIdAndUpdate(req.cookies.userId, {
                qa: {date: new Date(), answ: qa2025},
                active: 900
            })
             res.redirect("/en/mentor/sign-up-qa?alert=user_veto")
        } else {
            //Add to Profile Campaigns array  
            await Mentor.findByIdAndUpdate(req.cookies.userId, {
                qa: {date: new Date(), answ: qa2025},
                active: 1
            })
            res.redirect("/en/mentor/"+req.cookies.userId)
        }
        
      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//-------------------- QA for Settings
//QA
router.get('/qa', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "QA",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: "",
        bt: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case 'qa_update':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Your answers have been updated.";
                modalAlert.bt = "bt-blue-trans bt-round w160px"
                break;
            case 'qa_veto':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "It seems you're going through a tough time. We are sorry, but you cannot be a mentor right now. To be an effective mentor, you need to be in a stable place yourself. Please seek professional help for your well-being. You don't have to go through this alone.";
                modalAlert.bt = "nodisplay"
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: req.cookies.userId});

        res.render('english/profile/mentor/mentor-settings-qa', {
            locals, back, modalAlert,
            myMentor, questions2025,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//QA - POST
router.post('/qa', async (req, res)=>{
    try {
        const {question1, question2, question3, question4, question5, question6, question7} = req.body;
        const qa2025 = [question1, question2, question3, question4, question5, question6, question7];
        
        // Check if all answers are the last option for each question
        const allSevere = qa2025.every((answer, idx) => 
            answer === questions2025[idx].options[questions2025[idx].options.length - 1]
        );

        if (allSevere) {
            //Update Mentor QA 
            await Mentor.findByIdAndUpdate(req.cookies.userId, {
                qa: {date: new Date(), answ: qa2025},
                active: 900
            })
            res.redirect("/en/mentor/qa?alert=qa_veto")
        } else {
            //Update Mentor QA 
            await Mentor.findByIdAndUpdate(req.cookies.userId, {
                qa: {date: new Date(), answ: qa2025},
            })
            res.redirect("/en/mentor/qa?alert=qa_update")
        }
      } catch (error) {
        console.log(error);
        res.redirect("/error")
      }
});

// REGISTER USER FROM CLIENT
router.get('/register-mentor-from-client', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Register mentor",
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
            case 'agree_terms':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Please agree to the Terms of Service and Privacy Policy to continue.";
                break;
            case '18':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "You must be at least 18 years old.";
                break;
            case 'invalid_email':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "This email is already registered.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }

    try {
        const countryList = Object.values(countries).map(c => c.name).sort();
        let languages = ISO6391.getAllNames();
        const sec1 = await PageSection.findOne({_id: sectionIdEn.signUp});

        const myProfile = await Profile.findOne({_id: req.cookies.userId});

    
        res.render('english/profile/mentor/register-mentor-from-client', {
            locals, modalAlert,  
            countryList, eu_lang, sec1, myProfile
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }

});
// REGISTER USER - post FROM CLIENT
router.post('/register-mentor-from-client', async(req, res)=>{
    try {
        //Check if agrees to Terms of Services
        const { agree } = req.body;
        if (!agree) {
            return res.redirect("/en/mentor/register-mentor-from-client?alert=agree_terms");
        }
        // Check if email already exists in Profile database
        const existingProfile = await Mentor.findOne({ email: req.body.email });
        if (existingProfile) {
            return res.redirect("/en/mentor/register-mentor-from-client?alert=invalid_email");
        }

        // Create the user with an email token
        const {fname, lname, email, phone, password, location, language1, language2, language3, birthD} = req.body;
        const language = [language1, language2, language3].filter(l => l && l.length > 0);

        let languages = [];

        if (Array.isArray(language)) {
        languages = language.map(l => ISO6391.getCode(l));
        } else if (language) {
        languages = [ISO6391.getCode(language)];
        }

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
            return res.redirect("/en/mentor/register-mentor-from-client?alert=18");
        }
        
        const token = crypto.randomBytes(32).toString('hex'); 

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //Create new Mentor
        const mentor = await Mentor.create({
            fname, lname, email, phone, password: hashedPassword, location, language:languages, birthD,
            userid: req.cookies.userId,
            active: [0, new Date()],
            emailToken: token,
            isVerified: false,
        });

        //Add Mentor id to Profile
        await Profile.findByIdAndUpdate(req.cookies.userId, {
            mentorid: mentor._id
        })

        // Set cookies
        res.cookie('userId', mentor._id, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "mentor", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        // Setup Nodemailer and send verification email -------------
        const verifyLink = `${process.env.BASE_URL}/en/mentor/verify/${token}`;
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
        subject: 'Almost There! Verify Your Account',
        html: `
            <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                <h3 style="margin: 40px 0 20px 0;">Hi ${fname} ${lname},</h3>
                <p style="color: #383838; margin: 20px 0;">Welcome to TalkingJet! We're thrilled to have you as part of our community. To complete your registration and unlock all the awesome features, we just need to verify your email. <br>Please click the link below to verify your account:</p>
                <a href="${verifyLink}"><h3 style="color: #041c94; margin: 20px 0;">Verification Link</h3></a>
                <p style="color: #383838; margin: 20px 0;">If you didn't sign up for an account with us, no worries—just ignore this email, and your account won't be created. <br>Looking forward to having you with us!</p>
                <p style="color: #383838; margin: 20px 0 0 0;">Best, <br>The TalkingJet Team</p>
                <a href="https://www.talkingjet.com/"><p style="color: #041c94; margin: 10px 0px 40px 0px;">www.talkingjet.com</p></a>
            </div>
            ` 
        });
        //------------------------
        //Add to statistics
        const mentorDoc = await Statistics.findOne({_id: statisticDocuments.mentorAmount});
        mentorDoc.amount = mentorDoc.amount + 1;
        await mentorDoc.save();

        res.redirect(`/en/mentor/register-set-topics`); 
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//----------------------------------------------
//LOGIN post
router.post('/login', async function (req, res) {
    try {
      const {emailm, passwordm} = req.body;
      const profile = await Mentor.findOne({email: emailm});

      if(!profile) { //If the profile does not exist OR active status is 1000 (deleted)
        res.redirect("/en/login/0?alert=passwords_dont_match_mentor")
      } else if (profile.active && profile.active[0] === 1000) {
        res.redirect("/en/login/0?alert=account_deleted_mentor");
      } else { //If the profile exists, check if the password matches
        const isMatch = await bcrypt.compare(passwordm, profile.password);
        if(isMatch) { //Email matches with password
            // Set cookies
            res.cookie('userId', profile._id, {
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });
            res.cookie('userType', "mentor", {
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });
            
            res.redirect('/en/mentor/'+profile._id); 
        } else {
            res.redirect("/en/login/0?alert=passwords_dont_match_mentor")
        }
      }
    } catch (error) {
      console.log(error);
      res.redirect("/en/login/0")
    }
});
//--------------------------------
//Available schedule
router.get('/available-schedule', async (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Available schedule",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "/js/script.js",
        noteClass: "nodisplay"
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case 'time_exists':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "This time is already scheduled.";
                break;
            case 'time_too_close':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "The time overlaps with an existing one (one hour is reserved for one session).";
                break;                
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: req.cookies.userId});
        if (myMentor.timeTable < 1) {
            locals.noteClass = "textDark-c margin-b-20"
        }

        let timeTable = [];
        if (myMentor && myMentor.timeTable) {
            // 1. Filter out past dates, 2. Sort ascending, 3. Convert to UTC string
            const cleanedTimeTable = myMentor.timeTable
                .map(date => new Date(date)) // Convert to Date objects
                .filter(dateObj => dateObj > new Date()) // Only future dates
                .sort((a, b) => a - b) // Closest to farthest
                .map(dateObj => dateObj.toISOString()); // Convert back to UTC string

            // 4. Update in DB if changed
            await Mentor.findByIdAndUpdate(myMentor._id, { timeTable: cleanedTimeTable });
            myMentor.timeTable = cleanedTimeTable; // Update local object if needed
            
            timeTable = myMentor.timeTable
        }
        
        res.render('english/profile/mentor/available-schedule', {
            locals, modalAlert, bin, timeTable
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Available schedule add to DB - POST
router.post('/available-schedule-add', async (req, res)=>{
    try {
        const { utcDatetime } = req.body;
        // Find the mentor in the DB
        const myMentor = await Mentor.findById(req.cookies.userId);
        if (!myMentor) {
            return res.redirect('/en/login/0');
        }
        // Check if utcDatetime already exists in timeTable
        if (myMentor.timeTable && myMentor.timeTable.includes(utcDatetime)) {
            return res.redirect('/en/mentor/available-schedule?alert=time_exists');
        }

        // Check if utcDatetime is too close to any existing time (less than 30 minutes apart)
        const newTime = new Date(utcDatetime);
        const THIRTY_MINUTES = 30 * 60 * 1000;

        if (myMentor.timeTable.some(time => Math.abs(new Date(time) - newTime) <= THIRTY_MINUTES)) {
        return res.redirect('/en/mentor/available-schedule?alert=time_too_close');
        }

        // Check if utcDatetime already exist in any of the booked sessions
        if (myMentor.bookings && myMentor.bookings.length > 0) {
            // Find all booking documents for this mentor
            const existingBookings = await Booking.find({
                _id: { $in: myMentor.bookings }
            });
            
            // Check if any booking has the same time or is less than 30 minutes apart
            const hasConflict = existingBookings.some(booking => {
                const bookingTime = new Date(booking.startTime);
                return Math.abs(bookingTime - newTime) <= THIRTY_MINUTES;
            });
            
            if (hasConflict) {
                return res.redirect('/en/mentor/available-schedule?alert=time_exists');
            }
        }

        // Add utcDatetime to timeTable
        await Mentor.findByIdAndUpdate(
            req.cookies.userId,
            { $push: { timeTable: utcDatetime } },
            { new: true }
        );
        res.redirect('/en/mentor/available-schedule');
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Available schedule delete from DB 
router.post('/available-schedule-delete/:dateTime', async (req, res)=>{
    try {
        const dateTimeToDelete = req.params.dateTime;
        
        // Remove the specific dateTime from the timeTable array
        await Mentor.findByIdAndUpdate(
            req.cookies.userId,
            { $pull: { timeTable: dateTimeToDelete } },
            { new: true }
        );

        res.redirect('/en/mentor/available-schedule')
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});

//--------------------------------
//Booked sessions 
router.get('/booked-sessions-list', async (req, res)=>{
    const userId = req.cookies.userId;
    const locals = {
        myProfileID: userId,
        lang: 'en',
        title: "Booked sessions",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "/js/script.js",
        alertText: "",
        start: false
    }
    try {
        const myProfile = await Mentor.findOne({_id: userId});
        
        // Find all bookings for this user
        const bookings = await Booking.find({
            _id: { $in: myProfile.bookings }
        }).sort({ startTime: -1 }); // Sort by startTime in descending order startTime: -1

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


        res.render('english/profile/mentor/booked-sessions-list-mentor', {
            locals, back, person, comment, star,
            myProfile,
            bookings: formattedBookings,
            paginatedList, perPage, page, totalPages, arrow
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Booked session status update - POST
router.post('/booked-sessions-status-update/:bookingID', async (req, res)=>{
    try {
        const { status, dm } = req.body;
        //Add to Profile Campaigns array  
        await Booking.findByIdAndUpdate(req.params.bookingID, {
            $push: { dm: ["m", dm] },
            status
        })
    
        res.redirect("/en/mentor/booked-sessions-list")
      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//Booked session START button - POST
router.post('/booked-sessions-start/:bookingID', async (req, res)=>{
    try {
        //Client joined the session
        await Booking.findByIdAndUpdate(req.params.bookingID, {
            joinedM: new Date()
        })
        const booking = await Booking.findById(req.params.bookingID);

        res.redirect(`${booking.meetLink}`)
      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//Booking rating
router.post('/booking-rate', async (req, res)=>{
    try {
        const { bookingId, rate, dm } = req.body;

        //Update Booking
        const booking = await Booking.findByIdAndUpdate(bookingId, {
            $set: { 'rate.1': rate },
            $push: { dm: ["m", dm] }
        })

        //Update Client rating
        const profile = await Profile.findById(booking.user);

        const newCount = profile.ratetotal + 1;
        const newAverage = Math.round(((profile.rate * profile.ratetotal) + Number(rate)) / newCount);
    
        profile.rate = newAverage;
        profile.ratetotal = newCount;
        await profile.save();
      
        // Trigger Google login with redirect to step 2
        res.redirect("/en/mentor/booked-sessions-list");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//--------------------------------
//SETTINGS
router.get('/settings', async (req, res)=>{
    const locals = {
        myMentorID: req.cookies.userId,
        lang: 'en',
        title: "My profile info",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "",
            bt: ""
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
        const myMentor = await Mentor.findOne({_id: locals.myMentorID});

        if (myMentor.active[0] == 900) {
            locals.modalAlert.class = "modal";
            locals.modalAlert.title = "";
            locals.modalAlert.text = "It seems you're going through a tough time. We are sorry, but you cannot be a mentor right now. To be an effective mentor, you need to be in a stable place yourself. Please seek professional help for your well-being. You don't have to go through this alone.";
            locals.modalAlert.bt = "nodisplay"
        }
        res.render('english/profile/mentor/mentor-settings', {
            locals, back, settings, cookie, bin,
            myMentor,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Settings - level
router.get('/settings-level', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "Mentoring level",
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
            case 'stripe_onboarding_ok':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Stripe onboarding was completed";
                break;
            case 'stripe_onboarding_not':
                modalAlert.class = "modal";
                modalAlert.title = "Please try again.";
                modalAlert.text = "Stripe onboarding was not completed";
                break;
            case 'stripe_product_created':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Your hourly rate is set.";
                break;
            case 'mentor_request':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Your request has been received. We will review it as soon as possible.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: req.cookies.userId});

        res.render('english/profile/mentor/mentor-settings-level', {
            locals, back, wallet: fillerIcons.wallet, modalAlert, myMentor
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// POST - request - become profesional mentor
router.post('/settings-level-request-profesional', async (req, res)=>{
    try {
        const myMentor = await Mentor.findOne({_id: req.cookies.userId});
        myMentor.level[2] = 22;
        await myMentor.save();
        
        // Setup Nodemailer
        const mentorAdminProfile = `${process.env.BASE_URL}/headquarters/view-profile-mentors/${myMentor._id}`;
        const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        });

        await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: 'Request to become a Professional Mentor',
        html: `
            <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                <p style="color: #383838; margin: 20px 0 20 0;">A new Professional Mentor request has been received.</p>
                <p style="color: #383838; margin: 20px 0;">Mentor who sent the request:</p>
                <a href="${mentorAdminProfile}"><h3 style="color: #041c94; margin: 20px 0;">${myMentor.fname} ${myMentor.lname}</h3></a>
            </div>
            ` 
        });

        res.redirect("/en/mentor/settings-level?alert=mentor_request");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// POST - request - admin review
router.post('/settings-level-request-profesional-admin-review', async (req, res)=>{
    try {
        const myMentor = await Mentor.findOne({_id: req.body.mentorId});
        myMentor.level[2] = 23;
        await myMentor.save();

        res.redirect(`/headquarters/view-profile-mentors/${myMentor._id}`);
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//SETTINGS - POST mentor profile info update
router.post('/mentor-info-update', async (req, res)=>{
    const myMentorID = req.cookies.userId
    try {
        const {fname, lname, email, description, description2} = req.body;
      
        //Add to Profile Campaigns array  
        await Mentor.findByIdAndUpdate(myMentorID, {
            fname, lname, email, description, description2
        })
    
        res.redirect("/en/mentor/settings?alert=mentor_info_update")
      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//Settings - upload documents
router.get('/upload-documents', async (req, res)=>{
    const locals = {
        myMentorID: req.cookies.userId,
        lang: 'en',
        title: "Upload documents",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "",
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "":
                locals.alertText = "";
                break;
            default:
                break;
        }
    }
    try {
        const myMentor = await Mentor.findOne({_id: locals.myMentorID});

        res.render('english/profile/mentor/mentor-settings-upload-documents', {
            locals, back, location, person, hand, cookie, attachment, bin, settings, myMentor
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Settings - change password
router.get('/settings-change-password', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "Change password",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "",
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "password_dont_match":
                locals.alertText = "Password does not match";
                break;
            default:
                break;
        }
    }
    res.render('english/profile/mentor/mentor-settings-password', {
        locals, back, location, person, hand, cookie, bin, settings,
    })
});
// POST - change password
router.post('/settings-change-password', async (req, res)=>{
    try {
        const {passwordOld, passwordNew1, passwordNew2 } = req.body;

        // Validate that all required fields are present
        if (!passwordOld || !passwordNew1 || !passwordNew2) {
            return res.redirect("/en/mentor/settings-change-password?alert=password_dont_match");
        }

        // Get the user's profile
        const profile = await Mentor.findById(req.cookies.userId);
        if (!profile || !profile.password) {
            return res.redirect("/en/mentor/settings-change-password?alert=password_dont_match");
        }

        // Verify old password
        const isMatch = await bcrypt.compare(passwordOld, profile.password);
        if (!isMatch) {
            return res.redirect("/en/mentor/settings-change-password?alert=password_dont_match");
        }

        // Check if new passwords match
        if (passwordNew1 !== passwordNew2) {
            return res.redirect("/en/mentor/settings-change-password?alert=password_dont_match");
        }

        // Validate password requirements
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(passwordNew1)) {
            return res.redirect("/en/mentor/settings-change-password?alert=password_dont_match");
        }

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(passwordNew1, salt);
      
        // Update the password
        await Mentor.findByIdAndUpdate(req.cookies.userId, {
            password: hashedPassword
        });
    
        res.redirect("/en/mentor/settings?alert=mentor_info_update");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Settings - cookies and data
router.get('/settings-cookies-data', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "Cookies and data",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "",
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "#":
                locals.alertText = "";
                break;
            default:
                break;
        }
    }
    res.render('english/profile/mentor/mentor-settings-cookies-data', {
        locals, back
    })
});
// POST - change cookies policy agreement
router.post('/settings-change-cookies-policy', async (req, res)=>{
    try {
        const { cookiePolicy } = req.body;
        
        // Update the password

        /* await Profile.findByIdAndUpdate(req.cookies.userId, {
            password: hashedPassword
        }); */


        res.redirect("/en/login/0");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Settings - delete account
router.get('/settings-delete-account', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "Delete account",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
        alertText: "",
        modalAlert: {
            class: "nodisplay",
            title: "",
            text: "",
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "#":
                locals.alertText = "";
                break;
            default:
                break;
        }
    }
    res.render('english/profile/mentor/mentor-settings-delete-account', {
        locals, back
    })
});
// POST - delete account
router.post('/settings-delete-account', async (req, res)=>{
    try {
        // Update the password
        await Mentor.findByIdAndUpdate(req.cookies.userId, {
            active: [1000, new Date()]
        });

        res.redirect("/en/login/0");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//--------------------------------
//Profile MENTOR
router.get('/:myMentorID', async (req, res)=>{
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "My mentor profile",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "/js/script.js",
        modalReg: "nodisplay"
    }
    const modalVeto = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    const modalVetoRestrict = {class: "nodisplay",}
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case 'x':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "";
                break;

            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }

    try {
        // Set cookies
        res.cookie('userId', req.params.myMentorID, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "mentor", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        }); 
        console.log(req.params.myMentorID)
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});

        if (!myMentor.isVerified === true) {
            locals.modalReg = "modal-with-nav"
        }
        if (myMentor.active == 900) {
            modalVeto.class = "modal-with-nav"
        }
        if (myMentor.active == 901) {
            modalVetoRestrict.class = "modal-with-nav"
        }
        
        // Find all bookings with status 0 that start after current time
        let pendingBookings = [];
        if (myMentor && myMentor.bookings && myMentor.bookings.length > 0) {
            const currentTime = new Date();
            const bookings = await Booking.find({
                _id: { $in: myMentor.bookings },
                'status.0': 0,
                startTime: { $gt: currentTime }
            }).sort({ startTime: 1 }).limit(5);
            
            // Get all user IDs from bookings
            const userIds = bookings.map(booking => booking.user);
            
            // Find all user profiles
            const userProfiles = await Profile.find({ _id: { $in: userIds } });
            
            // Create a map of user profiles for quick lookup
            const userProfileMap = userProfiles.reduce((map, profile) => {
                map[profile._id.toString()] = profile;
                return map;
            }, {});
            
            // Format bookings with user info and formatted date
            pendingBookings = bookings.map(booking => {
                const userProfile = userProfileMap[booking.user];
                return {
                    ...booking.toObject(),
                    fname: userProfile ? userProfile.fname : '',
                    lname: userProfile ? userProfile.lname : '',
                    startTime: booking.startTime
                };
            });
        }
        let lastDm = {}
        if (myMentor.dmAdmin) {
            const dmAdmin = await DmAdmin.findOne({_id: myMentor.dmAdmin});
            lastDm = Array.isArray(dmAdmin.dms) && dmAdmin.dms.length > 0 ? dmAdmin.dms[dmAdmin.dms.length - 1] : {};
        }

        res.render('english/profile/profile-mentor', {
            locals, month, location, person, hand, starTwo,
            myMentor, mentorTopics, fillerIcons,
            pendingBookings, lastDm, modalVeto, modalAlert, modalVetoRestrict
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }

});
//Switch to mentor profile
router.get('/switch-to-mentor-cookie/:myMentorID', (req, res)=>{
    try {
        res.cookie('userId', req.params.myMentorID, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "mentor", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.redirect("/en/mentor/"+req.params.myMentorID)
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Profile MENTOR preview / others
router.get('/preview/:myMentorID', async (req, res)=>{
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "My profile preview",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "#",
    }

    try {
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});
        let timeTable = myMentor.timeTable;

        /* if (myMentor && myMentor.timeTable) {
            timeTable = myMentor.timeTable
                .filter(date => new Date(date) > new Date())
                .sort((a, b) => new Date(a) - new Date(b));
        } */

        res.render('english/profile/mentor/profile-mentor-prew', {
            locals, month, location, person, hand, starTwo,
            myMentor, mentorTopics, fillerIcons,
            timeTable
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }

});
//Profile MENTOR public / others
router.get('/public/:myMentorID', async (req, res)=>{
    //delete req.session.booking;
    const locals = {
        myMentorID: req.params.myMentorID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "/js/script.js",
    }
    //MODAL - Alert
    let modalAlert = {
        class: "nodisplay",
        title: "",
        text: []
    }
    //MODAL - the Same User
    let theSameUser = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "booked_session":
                modalAlert.class = "modal"
                modalAlert.title = "Done!";
                modalAlert.text = [
                    "Your session is now booked.",
                ];
                break;
            case "bought_session":
                modalAlert.class = "modal"
                modalAlert.title = "";
                modalAlert.text = [
                    "Continue booking by choosing your preferred date and time from mentors Available schedule",
                ];
                break;
            default:
                break;
        }
    }
    //MODAL - Booking
    let modalBooking = {class: "nodisplay",}
    if (req.query.booking) {
        switch (req.query.booking) {
            case "step2":
                modalBooking.class = "modal";
                break;
            default:
                break;
        }
    }

    try {
        //Public Mentor profile is used by Client who need to be Google Logged in to book a session
        const myProfile = await Profile.findOne({_id: req.cookies.userId}); 
        const myMentor = await Mentor.findOne({_id: req.params.myMentorID});
        locals.title = myMentor.lname+" "+myMentor.fname;

        if (myProfile.mentorid && myProfile.mentorid == req.params.myMentorID) {
            theSameUser.class = "modal-with-nav"
            theSameUser.title = "This is your mentor profile.";
            theSameUser.text = "You can't book yourself.";
        }

        let timeTable = [];

        if (myMentor && myMentor.timeTable) {
            // Filter out dates less than 24h ahead and sort from latest to furthest
            const now = new Date();
            const twentyFourHoursFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            timeTable = myMentor.timeTable
                /* .filter(date => new Date(date) > twentyFourHoursFromNow) */
                .sort((a, b) => new Date(a) - new Date(b));
        }

        res.render('english/profile/mentor/profile-mentor-public', {
            locals, month, location, person, hand,
            myMentor, myProfile, mentorTopics, fillerIcons, starTwo, 
            timeTable, modalAlert, theSameUser, modalBooking
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }

});


module.exports = router;