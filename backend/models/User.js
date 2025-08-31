const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false
  },
  avatar: {
    type: String,
    default: 'default.jpg'
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot be more than 500 characters'],
    default: ''
  },
  location: {
    type: String,
    maxlength: [100, 'Location cannot be more than 100 characters'],
    default: ''
  },
  website: {
    type: String,
    validate: {
      validator: function(v) {
        // Skip validation if the field is empty
        if (!v || v.trim() === '') return true;
        return validator.isURL(v);
      },
      message: 'Please provide a valid URL'
    },
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  resetPasswordExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  isProfileComplete: {
    type: Boolean,
    default: false
  }
});

// Add a post-save hook to log validation errors
userSchema.post('validate', function(doc, next) {
  const errors = [];
  
  // Check for validation errors
  if (doc instanceof Error && doc.errors) {
    Object.keys(doc.errors).forEach(field => {
      errors.push({
        field,
        message: doc.errors[field].message,
        kind: doc.errors[field].kind,
        value: doc.errors[field].value
      });
    });
    
    if (errors.length > 0) {
      console.error('Validation errors during save:', {
        model: 'User',
        errors: errors,
        data: {
          name: doc.name,
          email: doc.email,
          password: doc.password ? '[HIDDEN]' : undefined
        }
      });
    }
  }
  next();
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (error) {
    console.error('Error hashing password:', error);
    next(error);
  }
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if profile is complete
userSchema.methods.checkProfileCompletion = function() {
  return this.name && this.name.trim() !== '' && 
         this.avatar && this.avatar !== 'default.jpg' &&
         this.bio && this.bio.trim() !== '';
};

// Update isProfileComplete before saving
userSchema.pre('save', function(next) {
  if (this.isModified('name') || this.isModified('avatar') || this.isModified('bio')) {
    this.isProfileComplete = this.checkProfileCompletion();
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
