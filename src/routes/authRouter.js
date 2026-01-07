const express = require('express');
const { validateSignUp } = require('../utilis/validation');
const bcrypt = require('bcrypt');
const User = require('../models/UserModel');
const validator = require('validator');

const authRouter = express.Router();
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    httpOnly: true,
    secure: isProduction, 
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
};

authRouter.post('/signup', async (req, res) => {
  try {
    validateSignUp(req);
    const { firstName, lastName, emailId, password } = req.body;
    
    const existingUser = await User.findOne({ emailId: emailId.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered. Please use a different email or login.',
      });
    }
    
    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      firstName: firstName.trim(),
      lastName: lastName?.trim() || '',
      emailId: emailId.toLowerCase().trim(),
      password: passwordHash,
    });

    const savedUser = await user.save();
    const token = await savedUser.getJWT();
    res.cookie('token', token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      data: savedUser,
    });
  } catch (err) {
    console.error('Signup error:', err);
    
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered. Please use a different email.',
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
    res.status(500).json({
      success: false,
      error: err.message || 'Registration failed. Please try again.',
    });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const { emailId, password } = req.body;
    
    if (!emailId || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    if (!validator.isEmail(emailId)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address',
      });
    }
    
    const user = await User.findOne({ emailId: emailId.toLowerCase().trim() });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }
    
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }
    
    const token = await user.getJWT();
    res.cookie('token', token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      data: user,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.',
    });
  }
});

authRouter.post('/logout', async (req, res) => {
  try {
    // Clear cookie
    res.cookie('token', '', {
      ...getCookieOptions(),
      maxAge: 0,
      expires: new Date(0),
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully!',
    });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({
      success: false,
      error: 'Logout failed. Please try again.',
    });
  }
});

module.exports = authRouter;