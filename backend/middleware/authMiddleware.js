const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const { getJwtSecret } = require('../utils/authSecurity');
const { getMemoryUserById } = require('../controllers/authController');

const isDbReady = () => mongoose.connection.readyState === 1;

const protect = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token || typeof token !== 'string') {
    return res.status(401).json({ message: 'Not authorized, sign-in required' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!decoded || typeof decoded.id !== 'string') {
      return res.status(401).json({ message: 'Not authorized, invalid session' });
    }

    if (isDbReady()) {
      try {
        req.user = await User.findById(decoded.id).select('-password');
      } catch {
        // Check memory store below when DB record lookup fails or uses memory ID
      }
    }

    if (!req.user) {
      req.user = getMemoryUserById(decoded.id);
    }

    if (!req.user) {
      return res.status(401).json({ message: 'Session invalid or user no longer exists' });
    }

    req.authToken = token;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, session expired or invalid' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin === true) {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden: administrator privileges required' });
};

module.exports = { protect, admin };
