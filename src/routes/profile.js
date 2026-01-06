const express = require('express');
const { userAuth } = require('../middleware/auth');

const profileRouter = express.Router();

profileRouter.get('/profile/view', userAuth, async (req, res) => {
  try {
    const user = req.user;

    res.status(200).json({
      success: true,
      data: user, // Password automatically excluded via toJSON method
    });
  } catch (err) {
    console.error('Profile view error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve profile',
    });
  }
});

module.exports = profileRouter;