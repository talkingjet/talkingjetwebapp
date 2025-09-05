const express = require('express');
const router = express.Router();

const passport = require('passport');
const {routeDescriptionEN} = require('../../public/js/route-description');
const {arrow} = require('../../public/svg');
const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
const Topic = require('../models/Topic');
const PageSection = require('../models/PageSection');
const {sectionIdEn} = require('../../public/js/pageSectionIds');


// Index - home
router.get('/', async (req, res)=>{
    const locals = {
        currentPath: req.path, //for NAV
        lang: 'en',
        title: "Talking Jet",
        description: routeDescriptionEN.index,
        css: "/css/style-index-new.css",
        js: "/js/script.js",
    }
    const sec1 = await PageSection.findOne({_id: sectionIdEn.home.one});
    const sec2 = await PageSection.findOne({_id: sectionIdEn.home.two});
    const sec3 = await PageSection.findOne({_id: sectionIdEn.home.three});
    const sec4 = await PageSection.findOne({_id: sectionIdEn.home.four});

    const topics = await Topic.find({}, 'title findTitle');
    const titles = topics.map(topic => ({
        title: topic.title,
        findTitle: topic.findTitle
    }));

    res.render('index-en', {
      layout: 'layouts/layout-main-parallax',
      locals, arrow, sec1, sec2, sec3, sec4, titles})
});
//Agrree to cookies
router.post('/agree-to-cookies', async(req, res)=>{
  try {
      const returnUrl = req.body.returnUrl || '/'; // fallback if not provided

      // Set cookies
      res.cookie('cookiesAgree', "true", {
        maxAge: 1000 * 60 * 60 * 24 * 30 * 6, // 6 months
      });

      res.redirect(returnUrl);
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
//Restrict mentor
router.post('/restrict-mentor', async(req, res)=>{
  try {
      await Mentor.findByIdAndUpdate(req.body.mentorId, {
        active: 901,
     })
      res.redirect(`/headquarters/view-profile-mentors/${req.body.mentorId}`);
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
//Remove restriction for mentor
router.post('/remove-restriction-mentor', async(req, res)=>{
  try {
      await Mentor.findByIdAndUpdate(req.body.mentorId, {
        active: 1,
     })
      res.redirect(`/headquarters/view-profile-mentors/${req.body.mentorId}`);
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
//Restrict client
router.post('/restrict-client', async(req, res)=>{
  try {
      await Profile.findByIdAndUpdate(req.body.profileId, {
        active: 901,
     })
      res.redirect(`/headquarters/view-profile-clients/${req.body.profileId}`);
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
//Remove restriction for client
router.post('/remove-restriction-client', async(req, res)=>{
  try {
      await Profile.findByIdAndUpdate(req.body.profileId, {
        active: 1,
     })
      res.redirect(`/headquarters/view-profile-clients/${req.body.profileId}`);
  } catch (error) {
      console.log(error);
      res.redirect("/error")
  }
});
//------------------------------------ Google OAuth
// Start OAuth with optional redirect
router.get('/auth/google', (req, res, next) => {
    const redirectUrl = req.query.redirect || false;
    passport.authenticate('google', {
      scope: ['profile', 'email', 'https://www.googleapis.com/auth/calendar.events'],
      accessType: 'offline',
      prompt: 'consent',
      state: redirectUrl
    })(req, res, next);
  });

// Handle OAuth callback
router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/en/login/0' }),
  async (req, res) => {
    // Set cookie with user _id, same configuration as login route
    res.cookie('userId', req.user._id,  {
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    res.cookie('userType', "client", {
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    
    try {
      const profile = await Profile.findById(req.user._id);
      if (!profile) {
        console.log("Profile not found");
        return res.redirect("/en/login/0?alert=passwords_dont_match_client");
      }
      //Check if profile is not deleted
      if (profile.active && profile.active[0] === 1000) {
        return res.redirect("/en/login/0?alert=account_deleted");
      }
      //Check if profile neads sign up step2
      if (profile.active && profile.active[0] === 0) {
        return res.redirect(`/en/profile/sign-up/${req.user._id}`);
      }
      // Use state param as final redirect path
      const redirectTo = req.query.state || `/en/profile/${req.user._id}`;
      res.redirect(redirectTo);
    } catch (err) {
      console.log(err);
      res.redirect("/en/login/0?alert=passwords_dont_match_client");
    }
  });

//------------------------------------
//Log out
router.get('/log-out', (req, res)=>{
    try {
        res.clearCookie('userId');
        res.clearCookie('userType');
        res.redirect("/")
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});




module.exports = router;