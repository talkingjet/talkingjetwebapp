// config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/Profile'); // Adjust path to your user model

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  //callbackURL: process.env.GOOGLE_REDIRECT_URI,
  callbackURL: '/auth/google/callback',
  scope: ['profile', 'email', 'https://www.googleapis.com/auth/calendar.events'],
  accessType: 'offline',
  prompt: 'consent'
}, async (accessToken, refreshToken, profile, done) => {
  let user = await User.findOne({ email: profile.emails[0].value });

  if (user) {
    // Always update tokens on login
    user.googleId = profile.id;
    user.accessToken = accessToken;
    user.refreshToken = refreshToken;
    user.isVerified = true;
    await user.save();
  } else {
    // No user with that email — create new
    user = await User.create({
      googleId: profile.id,
      fname: profile.name.givenName,
      lname: profile.name.familyName,
      email: profile.emails[0].value,
      isVerified: true,
      active: 0, 
      accessToken,
      refreshToken
    });
  }
  done(null, user);
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => User.findById(id).then(user => done(null, user)));
