const express = require('express');
const router = express.Router();
const {asyncHandler} = require('../middleware/asyncErorrHandeler.js');
const { registerUser, loginUser, loginedUser } = require('../controllers/authUser.js');
const { isAuth } = require('../middleware/authMiddleware.js');

// user register
router.post('/user/register', asyncHandler(registerUser));
// user login
router.post('/user/login', asyncHandler(loginUser));
// get user
router.get('/user', isAuth, asyncHandler(loginedUser));

module.exports = router;
