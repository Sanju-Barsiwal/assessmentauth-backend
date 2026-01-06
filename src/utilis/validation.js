const validator = require('validator');

const validateSignUp = (req) => {
  const { firstName, lastName, password, emailId } = req.body;

  // Check if required fields are present
  if (!firstName || firstName.trim().length === 0) {
    throw new Error('First name is required');
  }

  if (firstName.trim().length < 2) {
    throw new Error('First name must be at least 2 characters long');
  }

  if (firstName.trim().length > 50) {
    throw new Error('First name cannot exceed 50 characters');
  }

  if (!emailId || !validator.isEmail(emailId)) {
    throw new Error('Please provide a valid email address');
  }

  if (!password) {
    throw new Error('Password is required');
  }

  if (!validator.isStrongPassword(password, {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })) {
    throw new Error('Password must be at least 8 characters and include uppercase, lowercase, number, and symbol');
  }

  return true;
};

module.exports = {
  validateSignUp,
};
