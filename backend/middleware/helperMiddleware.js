const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// create token
const createToken = (user, exp) => {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: exp,
  });
};

// generic multer uploader
const createMulterUpload = (destination, fieldname, multiple = false) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, destination),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1000);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 1 * 1024 * 1024 }, // 1MB
    fileFilter: (req, file, cb) => {
      const allowed = ["image/png", "image/jpg", "image/jpeg"];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error("Only .png, .jpg and .jpeg format allowed!"), false);
      }
    },
  });

  return multiple ? upload.array(fieldname) : upload.single(fieldname);
};

const uploadOneImage = (destination, fieldname) => createMulterUpload(destination, fieldname, false);
const uploadImages = (destination, fieldname) => createMulterUpload(destination, fieldname, true);

// create upload folder if not exists
const createUploadFolder = (destination) => {
  if (!fs.existsSync(destination)) {
    fs.mkdirSync(destination, { recursive: true });
  }
};

// delete uploaded image
const deleteUploadImage = (destination) => {
  if (fs.existsSync(destination)) {
    try {
      fs.unlinkSync(destination);
    } catch (err) {
      console.error(`Failed to delete ${destination}: ${err.message}`);
    }
  }
};

module.exports = {
  createToken,
  uploadOneImage,
  uploadImages,
  createUploadFolder,
  deleteUploadImage,
};
