// config/cloudinary.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

const profileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'profile_images',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 550, height: 550, crop: 'limit' }],
  },
});

const uiStorage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'ui_design_images',
      allowed_formats: ['jpg', 'jpeg', 'png'],
    },
});

const mentorStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'ui_design_images',
    allowed_formats: ['jpg', 'jpeg', 'png'],
  },
});

const documentStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    resource_type: 'raw',
    folder: 'documents',
    allowed_formats: ['pdf', 'doc', 'docx'],
  },
});

module.exports = { cloudinary, profileStorage, mentorStorage, uiStorage, documentStorage };
