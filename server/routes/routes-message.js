const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

const {routeDescriptionEN, routeDescriptionLV} = require('../../public/js/route-description');

const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');


//---------------------------------------- /message
router.post('/contact-form', async (req, res) => {
  try {
    const { fname, lname, email, message } = req.body;

        // Setup Nodemailer and send verification email -------------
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
        subject: 'TalkingJet CONTACT FORM',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet contact form</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/en/about-us?alert=contact_form`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
router.post('/contact-form-lv', async (req, res) => {
  try {
    const { fname, lname, email, message } = req.body;

        // Setup Nodemailer and send verification email -------------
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
        subject: 'TalkingJet CONTACT FORM',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet contact form</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/lv/about-us?alert=contact_form`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

// Contact Admin from profile - CLIENT
//EN
router.get('/contact-admin-en', async (req, res)=>{
  const locals = {
      lang: 'en',
      title: "Contact Admin",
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
          case "sent":
              modalAlert.class = "modal";
              modalAlert.title = "Thank you for the message!";
              modalAlert.text = "We will get back to you as soon as possible.";
              break;
          default:
              break;
      }
  }
  try {
      res.render('english/contact-admin', {locals, modalAlert})
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
router.post('/contact-admin-en', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    const { message } = req.body;
    const myProfile = await Profile.findOne({_id: userId});


        // Setup Nodemailer and send verification email -------------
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
        subject: 'Message to Admin',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet client profile</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${myProfile.fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${myProfile.lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${myProfile.email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/message/contact-admin-en?alert=sent`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//LV
router.get('/contact-admin-lv', async (req, res)=>{
  const locals = {
      lang: 'lv',
      title: "Sazināties",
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
          case "sent":
              modalAlert.class = "modal";
              modalAlert.title = "Paldies par ziņu!";
              modalAlert.text = "Mēs ar Jums sazināsimies, cik drīz vien iespējams.";
            break;
          default:
              break;
      }
  }
  try {
      res.render('latvian/contact-admin', {locals, modalAlert})
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
router.post('/contact-admin-lv', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    const { message } = req.body;
    const myProfile = await Profile.findOne({_id: userId});


        // Setup Nodemailer and send verification email -------------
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
        subject: 'Message to Admin',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet client profile</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${myProfile.fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${myProfile.lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${myProfile.email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/message/contact-admin-lv?alert=sent`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

// Contact Admin from profile - MENTOR
//EN
router.get('/contact-admin-en-mentor', async (req, res)=>{
  const locals = {
      lang: 'en',
      title: "Contact Admin",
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
          case "sent":
              modalAlert.class = "modal";
              modalAlert.title = "Thank you for the message!";
              modalAlert.text = "We will get back to you as soon as possible.";
              break;
          default:
              break;
      }
  }
  try {
      res.render('english/contact-admin-mentor', {locals, modalAlert})
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
router.post('/contact-admin-en-mentor', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    const { message } = req.body;
    const myMentor = await Mentor.findOne({_id: userId});


        // Setup Nodemailer and send verification email -------------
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
        subject: 'Message to Admin',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet client profile</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${myMentor.fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${myMentor.lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${myMentor.email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/message/contact-admin-en-mentor?alert=sent`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//LV
router.get('/contact-admin-lv-mentor', async (req, res)=>{
  const locals = {
      lang: 'lv',
      title: "Sazināties",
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
          case "sent":
              modalAlert.class = "modal";
              modalAlert.title = "Paldies par ziņu!";
              modalAlert.text = "Mēs ar Jums sazināsimies, cik drīz vien iespējams.";
            break;
          default:
              break;
      }
  }
  try {
      res.render('latvian/contact-admin-mentor', {locals, modalAlert})
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
router.post('/contact-admin-lv-mentor', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    const { message } = req.body;
    const myMentor = await Mentor.findOne({_id: userId});


        // Setup Nodemailer and send verification email -------------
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
        subject: 'Message to Admin',
        html: `
            <div style="background-color: #eafdd4; padding: 100px 40px; box-sizing: border-box; font-family: Arial, sans-serif; color: #383838;">
                <h1 style="margin-bottom: 40px; color: #0526c5;">From TalkingJet client profile</h1>
                <p style="color: #383838; margin-bottom: 10px;"><b>First name:</b> ${myMentor.fname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Last name:</b> ${myMentor.lname}</p>
                <p style="color: #383838; margin-bottom: 10px;"><b>Email:</b> ${myMentor.email}</p>
                <p style="color: #383838;"><b>Message:</b> ${message}</p>
            </div>
            `        
        });
        //------------------------

        res.redirect(`/message/contact-admin-lv-mentor?alert=sent`); 
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

module.exports = router;