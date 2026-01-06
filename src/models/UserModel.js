const mongoose = require('mongoose');
const validator = require('validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      minLength: [2, 'First name must be at least 2 characters'],
      maxLength: [50, 'First name cannot exceed 50 characters'],
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
      maxLength: [50, 'Last name cannot exceed 50 characters'],
    },
    emailId: {
      type: String,
      lowercase: true,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      validate: {
        validator: function (value) {
          return validator.isEmail(value);
        },
        message: 'Invalid email address: {VALUE}',
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minLength: [8, 'Password must be at least 8 characters'],
      validate: {
        validator: function (value) {
          return validator.isStrongPassword(value, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
          });
        },
        message: 'Password must contain at least 8 characters, including uppercase, lowercase, number, and symbol',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Method to generate JWT token
UserSchema.methods.getJWT = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  return token;
};

// Method to validate password
UserSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    user.password
  );
  return isPasswordValid;
};

// Remove password from JSON responses automatically
UserSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();
  
  // Remove sensitive fields
  delete userObject.password;
  delete userObject.__v;
  
  return userObject;
};

module.exports = mongoose.model('User', UserSchema);
