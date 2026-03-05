const User = require("../models/userModel.js");
const bcrypt = require("bcryptjs");
const { createToken } = require("../middleware/helperMiddleware.js");
const {
  uploadOneImage,
  createUploadFolder,
  deleteUploadImage
} = require("../middleware/helperMiddleware.js");
const path = require("path");
const multer = require("multer");
const CustomError = require("../config/CustomError.js");

const avatarDestination = path.join(path.dirname(__dirname), "./uploads/users");

// register user
const registerUser = async (req, res, next) => {
  let avatarPath;
  try {
    // create upload folder
    createUploadFolder(avatarDestination);
    const uploadAvater = uploadOneImage(avatarDestination, "avatar");

    uploadAvater(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ msg: err });
      } else if (err) {
        return res.status(400).json({ msg: "An unknown error occurred when uploading" });
      }

      const { name, password, username } = req.body;

      if (req.file) {
        avatarPath = `${avatarDestination}/${req.file.filename}`;
      }

      if (!name || !password || !username) {
        if (req.file) deleteUploadImage(avatarPath);
        return res.status(400).json({ msg: "name, password, username are required!" });
      }

      // check if user exists
      const userExist = await User.findOne({ where: { username } });
      if (userExist) {
        if (req.file) deleteUploadImage(avatarPath);
        return res.status(400).json({ msg: "This user already exists" });
      }

      // hash password
      const hashedPassword = bcrypt.hashSync(password, 10);

      // create new user
      const newUser = await User.create({
        name,
        username,
        password: hashedPassword,
        avater: req.file ? `${process.env.URL}/users/${req.file.filename}` : null
      });

      if (newUser) {
        // exclude password
        const user = await User.findOne({
          where: { id: newUser.id },
          attributes: { exclude: ['password', 'createdAt', 'updatedAt'] }
        });

        return res.status(201).json({ user });
      } else {
        return next(new CustomError("Something went wrong!", 400));
      }
    });
  } catch (error) {
    if (req.file) deleteUploadImage(avatarPath);
    return next(new CustomError(error.message, 400));
  }
};

// login user
const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(404).json({ msg: "This user does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Password is not correct" });
    }

    const token = createToken(user, "1d");
    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username
      },
      token,
      msg: "Login successful"
    });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};

// get logged in user
const loginedUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'createdAt', 'updatedAt'] }
    });

    if (!user) {
      return res.status(400).json({ msg: "No user exists in DB" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return next(new CustomError(error.message, 400));
  }
};

module.exports = {
  registerUser,
  loginUser,
  loginedUser
};
