const express = require('express');
const router = express.Router();

const fs = require('fs');
const path = require('path');

const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');

const tempDir = path.join(__dirname, '..', 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
}
/* ---------------------------------------- .../download */
//Download client user info
router.get('/export-user-data-client-en', async (req, res) => {
  try {
    if (!req.cookies.userId) return res.redirect(`/en/login/0`);

    const user = await Profile.findById(req.cookies.userId).lean();

    if (!user) return res.redirect(`/en/login/0`);

    // Build export object (exclude sensitive fields)
    const {
        password, accessToken, refreshToken, 
        ...exportData
    } = user;

    const fileName = `user_data_${user._id}.json`;
    const filePath = path.join(__dirname, '..', 'temp', fileName);

    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

    res.download(filePath, fileName, (err) => {
        fs.unlinkSync(filePath); // Clean up after sending
        if (err) console.error('Download error:', err);
    });

  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

//Download mentor user info
router.get('/export-user-data-mentor-en', async (req, res) => {
  try {
    if (!req.cookies.userId) return res.redirect(`/en/login/0`);

    const user = await Mentor.findById(req.cookies.userId).lean();

    if (!user) return res.redirect(`/en/login/0`);

    // Build export object (exclude sensitive fields)
    const {
        password, accessToken, refreshToken, 
        ...exportData
    } = user;

    const fileName = `user_data_${user._id}.json`;
    const filePath = path.join(__dirname, '..', 'temp', fileName);

    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

    res.download(filePath, fileName, (err) => {
        fs.unlinkSync(filePath); // Clean up after sending
        if (err) console.error('Download error:', err);
    });

  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

//Download client user info
router.get('/export-user-data-client-lv', async (req, res) => {
  try {
    if (!req.cookies.userId) return res.redirect(`/lv/login/0`);

    const user = await Profile.findById(req.cookies.userId).lean();

    if (!user) return res.redirect(`/lv/login/0`);

    // Build export object (exclude sensitive fields)
    const {
        password, accessToken, refreshToken, 
        ...exportData
    } = user;

    const fileName = `user_data_${user._id}.json`;
    const filePath = path.join(__dirname, '..', 'temp', fileName);

    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

    res.download(filePath, fileName, (err) => {
        fs.unlinkSync(filePath); // Clean up after sending
        if (err) console.error('Download error:', err);
    });

  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

//Download mentor user info
router.get('/export-user-data-mentor-lv', async (req, res) => {
  try {
    if (!req.cookies.userId) return res.redirect(`/lv/login/0`);

    const user = await Mentor.findById(req.cookies.userId).lean();

    if (!user) return res.redirect(`/lv/login/0`);

    // Build export object (exclude sensitive fields)
    const {
        password, accessToken, refreshToken, 
        ...exportData
    } = user;

    const fileName = `user_data_${user._id}.json`;
    const filePath = path.join(__dirname, '..', 'temp', fileName);

    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

    res.download(filePath, fileName, (err) => {
        fs.unlinkSync(filePath); // Clean up after sending
        if (err) console.error('Download error:', err);
    });

  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});


module.exports = router;