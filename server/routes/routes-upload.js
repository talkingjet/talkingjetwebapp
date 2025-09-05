const express = require('express');
const router = express.Router();

const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { profileStorage, mentorStorage, uiStorage, documentStorage } = require('../config/cloudinary');
const upload = multer({ storage: profileStorage });
const uploadMentor = multer({ storage: mentorStorage });
const uploadUI = multer({ storage: uiStorage });
const uploadDoc = multer({storage: documentStorage});

const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');
const PageSection = require('../models/PageSection');
const Blog = require('../models/Blog');
const ProductVideo = require('../models/ProductVideo');
const ProductCourse = require('../models/ProductCourse');


/* ---------------------------------------- .../upload */
//Profile img
router.post('/profile-img-en', upload.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const profile = await Profile.findById(userId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (profile.imgP_publicId) {
      await cloudinary.uploader.destroy(profile.imgP_publicId);
    }

    // Save new image info from Cloudinary
    profile.imgP = req.file.path; // secure URL
    profile.imgP_publicId = req.file.filename; // public_id
    await profile.save();
    
    res.redirect(`/en/profile/${userId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
router.post('/mentor-img-en', upload.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const mentor = await Mentor.findById(userId); // session or JWT-based
    
    // Delete old image from Cloudinary if it exists
    if (mentor.imgP_publicId) {
      await cloudinary.uploader.destroy(mentor.imgP_publicId);
    }

    mentor.imgP = req.file.path; // Cloudinary URL
    mentor.imgP_publicId = req.file.filename; // public_id
    await mentor.save();

    res.redirect(`/en/mentor/${userId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
router.post('/profile-img-lv', upload.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const profile = await Profile.findById(userId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (profile.imgP_publicId) {
      await cloudinary.uploader.destroy(profile.imgP_publicId);
    }

    // Save new image info from Cloudinary
    profile.imgP = req.file.path; // secure URL
    profile.imgP_publicId = req.file.filename; // public_id
    await profile.save();
    
    res.redirect(`/lv/profile/${userId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
router.post('/mentor-img-lv', upload.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const mentor = await Mentor.findById(userId); // session or JWT-based
    
    // Delete old image from Cloudinary if it exists
    if (mentor.imgP_publicId) {
      await cloudinary.uploader.destroy(mentor.imgP_publicId);
    }

    mentor.imgP = req.file.path; // Cloudinary URL
    mentor.imgP_publicId = req.file.filename; // public_id
    await mentor.save();

    res.redirect(`/lv/mentor/${userId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Mentor documents
router.post('/mentor-doc', uploadMentor.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const mentor = await Mentor.findById(userId); // session or JWT-based
    const { docTitle } = req.body;

    // Push the new document
    mentor.sensitiveDoc.push({
      title: docTitle,
      img: req.file.path,
      img_publicId: req.file.filename,
    });
    await mentor.save();

    res.redirect('/en/mentor/upload-documents');
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Mentor documents - DELETE
router.post('/mentor-doc-delete', uploadMentor.single('image'), async (req, res) => {
  try {  
    const userId = req.cookies.userId
    const mentor = await Mentor.findById(userId); // session or JWT-based
    const { publicId } = req.body;

    // Find the material object
    const documentObject = mentor.sensitiveDoc.find(m => m.img_publicId === publicId);
    if (documentObject) {
      // Delete file from Cloudinary
      await cloudinary.uploader.destroy(documentObject.img_publicId, { resource_type: 'raw' });
      // Remove from sensitiveDoc array
      mentor.sensitiveDoc = mentor.sensitiveDoc.filter(m => m.img_publicId !== publicId);
      await mentor.save();
    }

    res.redirect('/en/mentor/upload-documents');
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Mentor documents
router.post('/mentor-doc-lv', uploadMentor.single('image'), async (req, res) => {
  const userId = req.cookies.userId
  try {
    const mentor = await Mentor.findById(userId); // session or JWT-based
    const { docTitle } = req.body;

    // Push the new document
    mentor.sensitiveDoc.push({
      title: docTitle,
      img: req.file.path,
      img_publicId: req.file.filename,
    });
    await mentor.save();

    res.redirect('/lv/mentor/upload-documents');
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Mentor documents - DELETE
router.post('/mentor-doc-delete-lv', uploadMentor.single('image'), async (req, res) => {
  try {  
    const userId = req.cookies.userId
    const mentor = await Mentor.findById(userId); // session or JWT-based
    const { publicId } = req.body;

    // Find the material object
    const documentObject = mentor.sensitiveDoc.find(m => m.img_publicId === publicId);
    if (documentObject) {
      // Delete file from Cloudinary
      await cloudinary.uploader.destroy(documentObject.img_publicId, { resource_type: 'raw' });
      // Remove from sensitiveDoc array
      mentor.sensitiveDoc = mentor.sensitiveDoc.filter(m => m.img_publicId !== publicId);
      await mentor.save();
    }

    res.redirect('/lv/mentor/upload-documents');
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Page img
router.post('/page-img/:secId/:key/:cloudinaryId', uploadUI.single('image'), async (req, res) => {
  try {
    const section = await PageSection.findById(req.params.secId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (section[req.params.cloudinaryId]) {
      await cloudinary.uploader.destroy(section[req.params.cloudinaryId]);
    }

    section[req.params.key] = req.file.path; // Cloudinary URL
    section[req.params.cloudinaryId] = req.file.filename; // Cloudinary public_id
    await section.save();
    res.redirect("/headquarters");
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Page Self-Help Hub section No1 elements
router.post('/shh-elements/:secId/:index', uploadUI.single('image'), async (req, res) => {
  try {
    const section = await PageSection.findById(req.params.secId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (section.img[req.params.index].public_id) {
      await cloudinary.uploader.destroy(section.img[req.params.index].public_id);
    }

    const boxImg = {
      img: req.file.path, // Cloudinary URL
      public_id: req.file.filename, // Cloudinary public_id  
    }
    section.img[req.params.index] = boxImg
    await section.save();
    res.redirect("/headquarters/en-content-sh-hub/img");
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Page Self-Help Hub section No1 elements LATVIAN
router.post('/shh-elements-lv/:secId/:index', uploadUI.single('image'), async (req, res) => {
  try {
    const section = await PageSection.findById(req.params.secId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (section.img[req.params.index].public_id) {
      await cloudinary.uploader.destroy(section.img[req.params.index].public_id);
    }

    const boxImg = {
      img: req.file.path, // Cloudinary URL
      public_id: req.file.filename, // Cloudinary public_id  
    }
    section.img[req.params.index] = boxImg
    await section.save();
    res.redirect("/headquarters/lv-content-sh-hub/img");
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Blog img
router.post('/blog-img/:blogId/:secIndex', uploadUI.single('image'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);

    // Delete old image from Cloudinary if it exists
    if (blog.sections[req.params.secIndex].img_publicId) {
      await cloudinary.uploader.destroy(blog.sections[req.params.secIndex].img_publicId);
    }

    blog.sections[req.params.secIndex].img = req.file.path; // Cloudinary URL
    blog.sections[req.params.secIndex].img_publicId = req.file.filename; // Cloudinary public_id
    await blog.save();
    res.redirect(`/en/blog/edit/${req.params.blogId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Blog main img
router.post('/blog-img-main/:blogId', uploadUI.single('image'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);

    // Delete old image from Cloudinary if it exists
    if (blog.imgMain_publicId) {
      await cloudinary.uploader.destroy(blog.imgMain_publicId);
    }

    blog.imgMain = req.file.path; // Cloudinary URL
    blog.imgMain_publicId = req.file.filename; // Cloudinary public_id
    await blog.save();
    res.redirect(`/en/blog/edit/${req.params.blogId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Video img
router.post('/video-img/:videoId', uploadUI.single('image'), async (req, res) => {
  try {
    const video = await ProductVideo.findById(req.params.videoId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (video.imgMain_publicId) {
      await cloudinary.uploader.destroy(video.imgMain_publicId);
    }

    video.imgMain = req.file.path; // Cloudinary URL
    video.imgMain_publicId = req.file.filename; // Cloudinary public_id
    await video.save();
    res.redirect(`/en/shop/edit-product-video/${req.params.videoId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});
//Course img
router.post('/course-img/:courseId', uploadUI.single('image'), async (req, res) => {
  try {
    const course = await ProductCourse.findById(req.params.courseId); // session or JWT-based

    // Delete old image from Cloudinary if it exists
    if (course.imgMain_publicId) {
      await cloudinary.uploader.destroy(course.imgMain_publicId);
    }

    course.imgMain = req.file.path; // Cloudinary URL
    course.imgMain_publicId = req.file.filename; // Cloudinary public_id
    await course.save();
    res.redirect(`/en/shop/edit-product-course/${req.params.courseId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error")
  }
});

//Course materials - documents
router.post('/course-doc/:courseId', uploadDoc.single('document'), async (req, res) => {
  try {
    const course = await ProductCourse.findById(req.params.courseId);
    const { docTitle } = req.body;

    // Delete existing material with same publicId
    const existingIndex = course.materials.findIndex(m => m.publicId === req.file.filename);
    if (existingIndex !== -1) {
      await cloudinary.uploader.destroy(req.file.filename, { resource_type: 'raw' });
      course.materials.splice(existingIndex, 1);
    }

    // Push the new document
    course.materials.push({
      title: docTitle,
      link: req.file.path,
      publicId: req.file.filename,
    });

    await course.save();
    res.redirect(`/en/shop/edit-product-course${req.params.courseId}`);
  } catch (error) {
    console.log(error);
    res.redirect("/error");
  }
});
//Course materials - documents - DELETE
router.post('/course-doc-delete/:courseId', async (req, res) => {
  try {
    const course = await ProductCourse.findById(req.params.courseId);
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).send('Missing publicId');
    }
    // Find the material object
    const material = course.materials.find(m => m.publicId === publicId);
    if (material) {
      // Delete file from Cloudinary
      await cloudinary.uploader.destroy(material.publicId, { resource_type: 'raw' });
      // Remove from materials array
      course.materials = course.materials.filter(m => m.publicId !== publicId);
      await course.save();
    }
    res.redirect(`/en/shop/edit-product-course/${req.params.courseId}`);
  } catch (error) {
    console.log(error);
    res.redirect('/error');
  }
});




module.exports = router;