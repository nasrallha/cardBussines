const express = require('express');
const router = express.Router();
const {asyncHandler} = require('../middleware/asyncErorrHandeler.js');
const { isAuth } = require('../middleware/authMiddleware.js');
const { createNewCard, fetchCard, fetchCards, updateCard, deleteOneCard, fetchUserCard, fetchBranchSerial } = require('../controllers/personalCard.js');

// add new card
router.post('/add', isAuth, asyncHandler(createNewCard));
// update card
router.put('/update/:id', isAuth, asyncHandler(updateCard));
// delete card
router.delete('/delete/:id', isAuth, asyncHandler(deleteOneCard));
// fetch single card
router.get('/fetchOne', isAuth,asyncHandler(fetchCard));
// fetch user card
router.get('/fetchusercard',asyncHandler(fetchUserCard));
// fetch multiple cards (by date)
router.get('/fetch', isAuth, asyncHandler(fetchCards));
// fetch barnch serial
router.get('/branchserial', isAuth, asyncHandler(fetchBranchSerial));

module.exports = router;
