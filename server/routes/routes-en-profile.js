const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
const bcrypt = require('bcrypt');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const nodemailer = require('nodemailer');

const {month} = require('../links');
const {back, location, person, hand, cookie, bin, comment, arrow, star, starTwo, settings} = require('../../public/svg');
const {questions2025} = require('../../public/js/signUpQa');
const {mentorTopics} = require('../../public/js/mentor-topics');
const { countries } = require('countries-list');
const {statisticDocuments} = require('../../public/js/statistics-document-ids');


const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
const DmAdmin = require('../models/DmAdmin');
const Topic = require('../models/Topic');
const Booking = require('../models/Booking');
const ProductVideo = require('../models/ProductVideo');
const ProductCourse = require('../models/ProductCourse');
const Statistics = require('../models/Statistics');


const { createGoogleMeetEvent } = require('../utils/googleMeet');

//----------------------------------------------/profile
//----------------------------------------------

//Book a session on one of the topics
router.get('/book-session', async (req, res)=>{
    const userId = req.cookies.userId;
    const locals = {
        myProfileID: userId,
        lang: 'en',
        title: "Book a session",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "#",
        alertText: "",
        pageTitle: ""
    }
    try {
        if (!req.cookies.userId) {
            return redirect("/en/login/0")
        }
        const topicDocument = await Topic.findOne({findTitle: req.query.topic});
        locals.pageTitle = "Mentors for "+topicDocument.title

        let topicMentors = [];
        if (topicDocument && topicDocument.mentorId) {
            const mentors = await Mentor.find(
                { _id: { $in: topicDocument.mentorId } },
                '_id lname fname description timeTable'
            );
            
            const now = new Date();
            const twentyFourHoursFromNow = new Date(now.getTime() /* + 24 * 60 * 60 * 1000 */);
            // Filter mentors with non-empty timeTable and map to include nearestTime
            let mentorsWithTime = mentors
                .map(mentor => {
                    if (Array.isArray(mentor.timeTable) && mentor.timeTable.length > 0) {
                        // Find the nearest future time that is at least 24 hours in the future
                        const times = mentor.timeTable.map(t => new Date(t));
                        const futureTimes = times.filter(time => time > twentyFourHoursFromNow);
                        
                        if (futureTimes.length === 0) {
                            return null; // No future times available (at least 24h in the future)
                        }
                        
                        let nearest = futureTimes[0];
                        let minDiff = futureTimes[0] - now;
                        for (let i = 1; i < futureTimes.length; i++) {
                            const diff = futureTimes[i] - now;
                            if (diff < minDiff) {
                                minDiff = diff;
                                nearest = futureTimes[i];
                            }
                        }
                        return {
                            _id: mentor._id,
                            lname: mentor.lname,
                            fname: mentor.fname,
                            description: mentor.description,
                            nearestTime: nearest,
                        };
                    }
                    return null;
                })
                .filter(m => m !== null);
            // Sort by nearestTime ascending
            mentorsWithTime.sort((a, b) => new Date(a.nearestTime) - new Date(b.nearestTime));
            topicMentors = mentorsWithTime;
        }

        //Pagination
        const perPage = 30;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(topicMentors.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedList = topicMentors.slice(start, end);

        res.render('english/profile/book-session-list', {
            locals, topicMentors, paginatedList, perPage, page, totalPages, arrow
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Book a session from mentor STEP 1
router.post('/booking-step-1', async (req, res)=>{
    try {
        const { mentorId, dateTime } = req.body;

        res.cookie('bookingM', mentorId,  {
            maxAge: 1 * 60 * 60 * 1000 // 1 hour saved mentor id
        });
        res.cookie('bookingD', dateTime, {
            maxAge: 1 * 60 * 60 * 1000 // 1 hour saved dateTime
        });
      
        // Trigger Google login with redirect to step 2
        res.redirect(`/auth/google?redirect=/en/mentor/public/${mentorId}?booking=step2`);
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});

//Book a session from mentor - final step in booking
router.post('/booking-step-2', async (req, res)=>{
    const userId = req.cookies.userId;
    const mentorId = req.cookies.bookingM;
    const dateTime = req.cookies.bookingD;

    try {
        const { topic, dm } = req.body;
        const startTime = new Date(dateTime);
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour
        const participant = await Profile.findById(userId);

        const event = await createGoogleMeetEvent(
            req.user,
            startTime,
            endTime,
            topic,
            participant.email
          );

        const booking = await Booking.create({
            mentor: mentorId,
            user: userId,
            dateTime, topic,
            dm: [["c", dm]],
            status: [0],
            googleEventId: event.id,
            meetLink: event.hangoutLink,
            startTime,
            endTime
        });
        await booking.save();

        // Fetch the profile and mentor documents
        const profile = await Profile.findById(userId);
        const mentor = await Mentor.findById(mentorId);
        let updatedBookingCredits = profile.bookingCredits || [];
        const mentorIndex = updatedBookingCredits.indexOf(mentorId);
        if (mentorIndex !== -1) {
            updatedBookingCredits.splice(mentorIndex, 1); // Remove only one occurrence
        }
        await Profile.findByIdAndUpdate(userId, {
            $push: { bookings: booking._id }
        });
        await Profile.findByIdAndUpdate(userId, {
            bookingCredits: updatedBookingCredits
        });

        // Update Mentor with new booking and remove the time slot from timetable
        await Mentor.findByIdAndUpdate(mentorId, {
            $push: { bookings: booking._id },
            $pull: { timeTable: dateTime }
        });

        //Send email to Mentor about the booking
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
            });
    
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: mentor.email,
            subject: 'New booking',
            html: `
                <div style="background-color: #eafdd4; padding: 20px; font-family: Arial, sans-serif; color: #383838;">
                    <h3 style="margin: 40px 0 20px 0;">Hi ${mentor.fname} ${mentor.lname},</h3>
                    <p style="color: #383838; margin: 20px 0;">${profile.fname} ${profile.lname} booked a session with you on ${topic} topic.</p>
                    <p style="color: #383838; margin: 20px 0 0 0;">Best, <br>The TalkingJet Team</p>
                    <a href="https://www.talkingjet.com/"><p style="color: #041c94; margin: 10px 0px 40px 0px;">www.talkingjet.com</p></a>
                </div>
                `        
            });

        //Add to statistics
        const bookingDoc = await Statistics.findOne({_id: statisticDocuments.bookedSessions});
        bookingDoc.amount = bookingDoc.amount + 1;
        await bookingDoc.save();

        res.redirect(`/en/mentor/public/${mentorId}?alert=booked_session`);
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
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
    }
    try {
        const myProfile = await Profile.findOne({_id: userId});
        
        // Find all bookings for this user
        const bookings = await Booking.find({
            _id: { $in: myProfile.bookings }
        }).sort({ startTime: -1 }); // Sort by startTime in descending order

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

        res.render('english/profile/booked-sessions-list', {
            locals, 
            back, person, comment, star,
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
            $push: { dm: ["c", dm] },
            status
        })
    
        res.redirect("/en/profile/booked-sessions-list")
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
            joinedC: new Date()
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
            $set: { 'rate.0': rate },
            $push: { dm: ["c", dm] }
        })
        //Update Mentor rating
        const mentor = await Mentor.findById(booking.mentor);

        const newCount = mentor.ratetotal + 1;
        const newAverage = Math.round(((mentor.rate * mentor.ratetotal) + Number(rate)) / newCount);
    
        mentor.rate = newAverage;
        mentor.ratetotal = newCount;
        await mentor.save();

        res.redirect("/en/profile/booked-sessions-list");
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//---------------------------------------------
//Settings
router.get('/settings', async (req, res)=>{
    const locals = {
        myProfileID: req.cookies.userId,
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
        }
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "client_info_update":
                locals.modalAlert.class = "modal";
                locals.modalAlert.title = "";
                locals.modalAlert.text = "Profile information has been updated.";
                break;
            default:
                break;
        }
    }
    try {
        const myProfile = await Profile.findOne({_id: locals.myProfileID});

        res.render('english/profile/profile-settings', {
            locals,
            back, location, person, hand, cookie, bin, settings,
            myProfile
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
// POST - Profila info UPDATE
router.post('/profila-info-update', async (req, res)=>{
    try {
        const {fname, lname, email, description,} = req.body;
      
        await Profile.findByIdAndUpdate(req.cookies.userId, {
            fname, lname, email, description,
        })
    
        res.redirect("/en/profile/settings?alert=client_info_update")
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
    res.render('english/profile/profile-settings-password', {
        locals,
        back, location, person, hand, cookie, bin, settings,
    })
});
// POST - change password
router.post('/settings-change-password', async (req, res)=>{
    try {
        const {passwordOld, passwordNew1, passwordNew2 } = req.body;

        // Validate that all required fields are present
        if (!passwordOld || !passwordNew1 || !passwordNew2) {
            return res.redirect("/en/profile/settings-change-password?alert=password_dont_match");
        }

        // Get the user's profile
        const profile = await Profile.findById(req.cookies.userId);
        if (!profile || !profile.password) {
            return res.redirect("/en/profile/settings-change-password?alert=password_dont_match");
        }

        // Verify old password
        const isMatch = await bcrypt.compare(passwordOld, profile.password);
        if (!isMatch) {
            return res.redirect("/en/profile/settings-change-password?alert=password_dont_match");
        }

        // Check if new passwords match
        if (passwordNew1 !== passwordNew2) {
            return res.redirect("/en/profile/settings-change-password?alert=password_dont_match");
        }

        // Validate password requirements
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(passwordNew1)) {
            return res.redirect("/en/profile/settings-change-password?alert=password_dont_match");
        }

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(passwordNew1, salt);
      
        // Update the password
        await Profile.findByIdAndUpdate(req.cookies.userId, {
            password: hashedPassword
        });
    
        res.redirect("/en/profile/settings?alert=client_info_update");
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
    res.render('english/profile/profile-settings-cookies-data', {
        locals, back,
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
    res.render('english/profile/profile-settings-delete-account', {
        locals, back
    })
});
// POST - delete account
router.post('/settings-delete-account', async (req, res)=>{
    try {
        // Update the password
        await Profile.findByIdAndUpdate(req.cookies.userId, {
            active: [1000, new Date()]
        });

        res.redirect("/en/login/0");
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});

//Payment history
router.get('/payment-history', async (req, res) => {
    const locals = {
        myProfileID: req.cookies.userId,
        lang: 'en',
        title: "Payment history",
        description: routeDescriptionEN.main,
        css: "/css/style-forms.css",
        js: "/js/script.js",
    }
    try {
      const profile = await Profile.findById(req.cookies.userId);
  
      if (!profile || !profile.stripeCustomerId) {
        return res.render('payment-history', { locals, paginatedList:[{date:"2025-07-12T10:00:00.000+00:00", title: "Subscription payment"}], perPage, page, totalPages,});
      }
  
      // Get Stripe charges (one-time + recurring)
      const charges = await stripe.charges.list({
        customer: profile.stripeCustomerId,
        //limit: 10,
      });

      // For each charge, try to get productTitle from PaymentIntent metadata
      const payments = await Promise.all(charges.data.map(async (charge) => {
        let description = charge.description || 'Payment';
        if (charge.payment_intent) {
          try {
            const paymentIntent = await stripe.paymentIntents.retrieve(charge.payment_intent);
            if (paymentIntent.metadata && paymentIntent.metadata.productTitle) {
              description = paymentIntent.metadata.productTitle;
            }
          } catch (e) {
            // If error fetching PaymentIntent, fallback to charge.description
          }
        }
        return {
          date: charge.created * 1000,
          description,
        };
      }));
  
    //Pagination
        const perPage = 30;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(payments.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedList = payments.slice(start, end);
        
      res.render('english/profile/profile-payment-history', { 
        locals, paginatedList, perPage, page, totalPages,
    });
  
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")    
    }
});
//---------------------------------------------
//Profile
router.get('/:myProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "My profile",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "/js/script.js",
        modalReg: "nodisplay",
    }
    const modalAlert = {
        class: "nodisplay",
        title: "",
        text: ""
    }
    const modalVetoRestrict = {class: "nodisplay",}
    const modal_cancel_sub_q = "nodisplay"
    if (req.query.alert) {
        switch (req.query.alert) {
            case "stripe_subsc_success":
                modalAlert.class = "modal";
                modalAlert.title = "You're all set!";
                modalAlert.text = "Your subscription is now active.";
                break;
            case "subscription_not_found":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Subscription is not found";
                break;
            case "subscription_cancelled":
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Subscription is cancelled";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        // Set cookies
        res.cookie('userId', req.params.myProfileID, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "client", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });    

        const myProfile = await Profile.findOne({_id: req.params.myProfileID});

        if (!myProfile.isVerified === true) {
            locals.modalReg = "modal-with-nav"
        }
        if (myProfile.active == 901) {
            modalVetoRestrict.class = "modal-with-nav"
        }

        let lastDm = {}
        if (myProfile.dmAdmin) {
            const dmAdmin = await DmAdmin.findOne({_id: myProfile.dmAdmin});
            lastDm = Array.isArray(dmAdmin.dms) && dmAdmin.dms.length > 0 ? dmAdmin.dms[dmAdmin.dms.length - 1] : {};
        }

        const topics = await Topic.find({}, 'title findTitle');
        const titles = topics.map(topic => ({
            title: topic.title,
            findTitle: topic.findTitle
        }));

        res.render('english/profile/profile-user', {
            locals, month, location, person, hand, starTwo,
            lastDm, titles, myProfile, modalAlert, modal_cancel_sub_q, modalVetoRestrict
        })
    } catch (error) {
        console.log(error);
        res.redirect("error")
    }

});
//Switch to user profile
router.get('/switch-to-user-cookie/:myProfileID', (req, res)=>{
    try {
        res.cookie('userId', req.params.myProfileID, {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.cookie('userType', "client", {
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
        res.redirect("/en/profile/"+req.params.myProfileID)
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Profile preview / others
router.get('/user/:myProfileID/:otherProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "",
        description: routeDescriptionEN.main,
        css: "/css/style-profile.css",
        js: "#",
        modal: {
            class: "nodisplay",
            title: "",
            text: ["",],
            bt: ["", ""]
        }
    }
    try {
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        let initials = myProfile.fname[0]+myProfile.lname[0]
        locals.title = myProfile.fname+" "+myProfile.lname

        const otherProfile = await Profile.findOne({_id: req.params.otherProfileID});


        res.render('english/profile/profile-user-other', {
            locals, month, location, person, hand, starTwo,
            myProfile, initials, questions2025,
            otherProfile
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }

});
//---------------------------------------------
//Sign up 2 - Complete the signing up
router.get('/sign-up/:myProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "Sign up step 2",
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
    try {
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        let initials = myProfile.fname[0]+myProfile.lname[0]
        const countryList = Object.values(countries).map(c => c.name);


        res.render('english/profile/profile-sign-up-complete', {
            locals, back, location, person, hand, cookie, bin,
            myProfile, initials,
            questions2025, countryList, modalAlert
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});
//Sign up 2 - Complete the signing up - POST
router.post('/sign-up-complete/:myProfileID', async (req, res)=>{
    try {
        const {question1, question2, question3, question4, question5, question6, question7} = req.body;
        const qa2025 = [question1, question2, question3, question4, question5, question6, question7];
        
        // Check if all answers are the last option for each question
        const allSevere = qa2025.every((answer, idx) => 
            answer === questions2025[idx].options[questions2025[idx].options.length - 1]
        );

        //Add to Profile Campaigns array  
        await Profile.findByIdAndUpdate(req.params.myProfileID, {
            qa: {date: new Date(), answ: qa2025},
            active: 1
        })

        if (allSevere) {
            res.redirect(`/en/profile/sign-up/${req.cookies.userId}?alert=user_veto`)
        } else {
            res.redirect("/en/profile/"+req.params.myProfileID)
        }

      } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
      }
});
//QA
router.get('/qa/:myProfileID', async (req, res)=>{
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
        text: ""
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case 'qa_update':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "Your answers have been updated.";
                break;
            case 'qa_severe':
                modalAlert.class = "modal";
                modalAlert.title = "";
                modalAlert.text = "It seems like you're going through a tough time. Please reach out to a mental health professional for support. You can contact a local helpline or crisis service in your country for immediate assistance. You don't have to face this alone.";
                break;
            default:
                modalAlert.class = "nodisplay";                
                break;
        }
    }
    try {
        const myProfile = await Profile.findOne({_id: req.cookies.userId});

        res.render('english/profile/profile-settings-qa', {
            locals, back, modalAlert,
            myProfile, questions2025,
        })
    } catch (error) {
        console.log(error);
        res.redirect("/error")
    }
});
//QA - POST
router.post('/qa/:myProfileID', async (req, res)=>{
    try {
        const {question1, question2, question3, question4, question5, question6, question7} = req.body;
        const qa2025 = [question1, question2, question3, question4, question5, question6, question7];
        
        // Check if all answers are the last option for each question
        const allSevere = qa2025.every((answer, idx) => 
            answer === questions2025[idx].options[questions2025[idx].options.length - 1]
        );

        //Add to Profile Campaigns array  
        await Profile.findByIdAndUpdate(req.params.myProfileID, {
            qa: {date: new Date(), answ: qa2025}
        })

        if (allSevere) {
            res.redirect("/en/profile/qa/"+req.params.myProfileID+"?alert=qa_severe")
        } else {
            res.redirect("/en/profile/qa/"+req.params.myProfileID+"?alert=qa_update")
        }
    
      } catch (error) {
        console.log(error);
        res.redirect("/error")
      }
});


  




//Self-help purchase list
router.get('/self-help-purchase-list/:myProfileID', async (req, res)=>{
    const locals = {
        myProfileID: req.params.myProfileID,
        lang: 'en',
        title: "Self-help purchases",
        description: routeDescriptionEN.main,
        css: "/css/style-list.css",
        js: "/js/script.js",
        alertText: "",
    }
    //MODAL - Alert
    let modalAlert = {
        class: "nodisplay",
        title: "",
        text: []
    }
    if (req.query.alert) {
        switch (req.query.alert) {
            case "stripe_course_success":
                modalAlert.class = "modal"
                modalAlert.title = "";
                modalAlert.text = [
                    "A new course has been added to your collection.",
                ];
                break;
            default:
                break;
        }
    }
    try {
        const myProfile = await Profile.findOne({_id: req.params.myProfileID});
        let initials = myProfile.fname[0]+myProfile.lname[0]
        const purchasedCoursesIds = myProfile.purchased.courses
        const purchasedCourses = [];
        
        // Fetch course details for each purchased course ID
        for (const courseId of purchasedCoursesIds) {
            const course = await ProductCourse.findById(courseId);
            if (course) {
                purchasedCourses.push({
                    _id: course._id,
                    title: course.title
                });
            }
        }


        //Pagination
        const perPage = 30;
        const page = parseInt(req.query.page) || 1;

        const totalPages = Math.ceil(purchasedCourses.length / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const paginatedList = purchasedCourses.slice(start, end);


        res.render('english/profile/purchase-list', {
            locals, back, 
            myProfile, initials,
            paginatedList, perPage, page, totalPages, arrow, modalAlert
        })
    } catch (error) {
        console.log(error);
        res.redirect("/en/login/0")
    }
});



async function updateDBdocument() {
    const id = "6866d05d7495f5c95c39172e" //Mike
    await Mentor.findByIdAndUpdate(id, {
        rate: 6,
        ratetotal: 2,
    })
}
//updateBooking()
async function updateBooking() {
    const id = "686ba96fea183f038fa87a3a" //Mike
    await Booking.findByIdAndUpdate(id, {
        rate: [],
    })
}
//updateBooking()

module.exports = router;