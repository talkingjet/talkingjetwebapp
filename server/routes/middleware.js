const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
//--------------------------------------------------------

function goToLogin(req, res, next) {
    const userID = req.cookies.UserID;
    if (!userID) {
      return res.redirect('/en/login/0');
    }
    next();
}

//--------------------------------------------------------

async function setUserNavInfo0(req, res, next) {
    const userID = req.cookies.userId;
  
    if (userID) {
        try {
            const user = await Profile.findOne({_id: userID});
            
            if (user) {
                res.locals.isLoggedIn = true;
                res.locals.myProfileID = user._id;
                res.locals.userInitials = user.fname[0] + user.lname[0];
            } else {
                res.locals.isLoggedIn = false;
                res.locals.userInitials = null;
            }
        } catch (error) {
            res.locals.isLoggedIn = false;
            res.locals.userInitials = null;
        }
    } else {
        res.locals.isLoggedIn = false;
        res.locals.userInitials = null;
    }
    next();
}

async function setUserNavInfo(req, res, next) {
    const userID = req.cookies.userId;
    const userType = req.cookies.userType; // 'client' or 'mentor'

    res.locals.userType = userType;
  
    res.locals.isLoggedIn = false;
    res.locals.userInitials = null;
  
    if (!userID || !userType) {
      return next();
    }
  
    try {
      let user;
      if (userType === 'client') {
        user = await Profile.findById(userID).select('fname lname');
      } else if (userType === 'mentor') {
        user = await Mentor.findById(userID).select('fname lname');
      }
  
      if (user) {
        const initials = `${user.fname[0]}${user.lname[0]}`.toUpperCase();
        res.locals.myID = user._id;
        res.locals.isLoggedIn = true;
        res.locals.userInitials = initials;
      }
    } catch (err) {
      console.error('Error fetching user initials:', err);
    }
  
    next();
  }



module.exports = {goToLogin, setUserNavInfo};