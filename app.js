require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const connectDB = require('./server/config/db');
const favicon = require('serve-favicon');
const {linksEN, navEN, footerEN, socMedia} = require('./server/links');
const {logo, burger} = require('./public/svg');

const path = require('path');
const cookieParser = require('cookie-parser');

const {setUserNavInfo} = require('./server/routes/middleware');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = 5000 || process.env.PORT;

/* For Stripe webhook */
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
const Profile = require('./server/models/Profile');
/* ------------- */

//Connect to Database
connectDB();

// Stripe webhook for subscribtion .completed and .updated and product purchase
app.post('/webhook-stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
  
    let event;
  
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  
    try {
      // INITIAL subscription (via Checkout)
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
  
        //If the checkout was subscription
        if (session.mode === 'subscription') {
          const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
            expand: ['subscription'],
          });
    
          const subscription = fullSession.subscription;
    
          await Profile.findOneAndUpdate(
            { stripeCustomerId: session.customer },
            {
              subscriptionId: subscription.id,
              subscriptionStart: new Date(subscription.current_period_start * 1000),
              subscriptionEnd: new Date(subscription.current_period_end * 1000),
            }
          );
        }
  
        //If the checkout was product purchase
        if (session.mode === 'payment') {
          //Get product type
          const productType = session.metadata?.productType;
          if (productType === 'course') {
              // Get the product ID from metadata
              const productCourseId = session.metadata?.productCourseId;
  
              await Profile.findOneAndUpdate(
                { stripeCustomerId: session.customer },
                { $addToSet: { 'purchased.courses': productCourseId } }
              );
          }
          if (productType === 'mentoring') {
            // Get the product ID from metadata
            const mentorId = session.metadata?.mentorId;
            console.log("webhook: "+mentorId)
            await Profile.findOneAndUpdate(
              { stripeCustomerId: session.customer },
              { $addToSet: { 'bookingCredits': mentorId } }
            );
          }
        }
      }
  
      // SUBSCRIPTION RENEWAL or UPDATE
      if (event.type === 'customer.subscription.updated') {
        const subscription = event.data.object;
  
        await Profile.findOneAndUpdate(
          { stripeCustomerId: subscription.customer },
          {
            subscriptionStart: new Date(subscription.current_period_start * 1000),
            subscriptionEnd: new Date(subscription.current_period_end * 1000),
          }
        );
      }
  
      res.status(200).send('Webhook processed');
    } catch (err) {
      console.error('Error processing webhook:', err);
      res.status(500).send('Webhook handler error');
    }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Make req accessible in all views (cookie modal redirect)
app.use((req, res, next) => {
    res.locals.request = req;
    next();
});

// Inject navigation and links for all templates in EN
app.use((req, res, next) => {
    res.locals.navEN = navEN;
    res.locals.linksEN = linksEN;
    res.locals.footerEN = footerEN;
    res.locals.socMedia = socMedia;
    res.locals.logo = logo;
    res.locals.burger = burger;
    next();
});

app.use(setUserNavInfo);
app.use(expressLayouts);
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(favicon(path.join(__dirname, 'public', 'favicon.ico')));

//For Google OAuth
const session = require('express-session');
const passport = require('passport');
require('./server/config/passport');

app.use(session({
  secret: 'your-session-secret',
  resave: false,
  saveUninitialized: false,
  rolling: true,
}));
app.use(passport.initialize());
app.use(passport.session());

//If the proxy says the original request was HTTPS, believe it.” for Google callbackURL
app.set('trust proxy', true);

// JWT Configuration
app.set('jwtSecret', process.env.JWT_SECRET || 'your-jwt-secret-key');

//Cookie modal
app.use((req, res, next) => {
    res.locals.showCookieModal = !req.cookies.cookiesAgree;
    next();
  });
//Routes
app.use('/', require('./server/routes/routes-main.js'));
app.use('/headquarters', require('./server/routes/routes-admin.js'));
app.use('/stripe', require('./server/routes/routes-stripe.js'));
app.use('/upload', require('./server/routes/routes-upload.js'));
app.use('/download', require('./server/routes/routes-download.js'));
app.use('/message', require('./server/routes/routes-message.js'));
app.use('/en', require('./server/routes/routes-en.js'));
app.use('/lv', require('./server/routes/routes-lv.js'));
app.use('/error', require('./server/routes/routes-error.js'));
// 404 - page does not exist
app.all('*', (req, res)=>{
    const locals = {
        lang: 'en',
        title: "Page is not found",
        description: "",
        css: "/css/style-error.css",
        js: "#",
    }
    res.render('error/404', locals)
});


app.listen(PORT, ()=>{
    console.log(`App works on localhost:${PORT}`)
})