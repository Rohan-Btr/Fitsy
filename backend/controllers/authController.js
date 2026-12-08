const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const {
  getJwtSecret,
  hashPassword,
  verifyPassword,
  safeCompareSecret,
} = require('../utils/authSecurity');

// In-memory user store (used when MongoDB is disconnected).
// Contains NO pre-seeded plaintext credentials or default admin passwords.
const memoryUsers = [];
let claimedAdminRecord = null;

const isDbReady = () => mongoose.connection.readyState === 1;

const getEnvAdminPasscode = () => {
  const val = process.env.ADMIN_PASSCODE;
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : null;
};

const buildAdminEnvUser = () => ({
  _id: 'user_admin_env',
  name: 'Studio Administrator',
  email: 'admin@fitsy.studio',
  isAdmin: true,
  shippingAddresses: [],
});

const generateTokenAndSetCookie = (req, res, userId) => {
  const token = jwt.sign({ id: String(userId) }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
  });

  const isHttps = Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
  res.cookie('token', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  return token;
};

const sanitizeUser = (user) => ({
  _id: String(user._id),
  name: user.name,
  email: user.email,
  isAdmin: Boolean(user.isAdmin),
  shippingAddresses: Array.isArray(user.shippingAddresses) ? user.shippingAddresses : [],
});

function validateEmailString(email) {
  if (typeof email !== 'string') return null;
  const clean = email.toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 160) return null;
  return clean;
}

// @desc    Check whether studio admin access has been configured
// @route   GET /api/auth/admin/status
// @access  Public
const getAdminStatus = async (_req, res) => {
  const viaEnv = Boolean(getEnvAdminPasscode());
  let dbHasAdmin = false;
  if (isDbReady()) {
    try {
      const existingAdmin = await User.findOne({ isAdmin: true }).select('_id');
      dbHasAdmin = Boolean(existingAdmin);
    } catch {
      dbHasAdmin = false;
    }
  }
  const adminConfigured = viaEnv || Boolean(claimedAdminRecord) || dbHasAdmin;
  return res.json({ adminConfigured, viaEnv });
};

// @desc    First-run one-time admin account claim (locked once claimed or env set)
// @route   POST /api/auth/admin/setup
// @access  Public (one-time bootstrap only)
const setupInitialAdmin = async (req, res) => {
  if (getEnvAdminPasscode() || claimedAdminRecord) {
    return res.status(409).json({
      message: 'Admin credentials are already configured on this server.',
    });
  }

  if (isDbReady()) {
    try {
      const existingAdmin = await User.findOne({ isAdmin: true }).select('_id');
      if (existingAdmin) {
        return res.status(409).json({
          message: 'An administrator account already exists.',
        });
      }
    } catch {
      // Proceed to claim checks
    }
  }

  const { name, email, password } = req.body || {};
  const cleanEmail = validateEmailString(email);
  if (!cleanEmail) {
    return res.status(400).json({ message: 'A valid admin email address is required.' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Admin password must be at least 8 characters.' });
  }

  const cleanName =
    typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : 'Studio Administrator';

  if (isDbReady()) {
    try {
      const duplicate = await User.findOne({ email: cleanEmail });
      if (duplicate) {
        return res.status(400).json({ message: 'That email is already registered.' });
      }
      const created = await User.create({
        name: cleanName,
        email: cleanEmail,
        password,
        isAdmin: true,
      });
      const token = generateTokenAndSetCookie(req, res, created._id);
      return res.status(201).json({ token, user: sanitizeUser(created) });
    } catch (error) {
      console.warn('[DB error during admin setup, using server memory store]:', error.message);
    }
  }

  const existingMemory = memoryUsers.find((u) => u.email === cleanEmail);
  if (existingMemory) {
    return res.status(400).json({ message: 'That email is already registered.' });
  }

  claimedAdminRecord = {
    _id: `user_admin_${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(password),
    isAdmin: true,
    shippingAddresses: [],
  };

  const token = generateTokenAndSetCookie(req, res, claimedAdminRecord._id);
  return res.status(201).json({ token, user: sanitizeUser(claimedAdminRecord) });
};

// @desc    Admin sign-in verified via process.env.ADMIN_PASSCODE or claimed scrypt hash
// @route   POST /api/auth/admin/login
// @access  Public
const loginAdmin = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Password is required.' });
  }

  const envPasscode = getEnvAdminPasscode();
  if (envPasscode) {
    if (!safeCompareSecret(password, envPasscode)) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }
    const adminUser = buildAdminEnvUser();
    const token = generateTokenAndSetCookie(req, res, adminUser._id);
    return res.json({ token, user: sanitizeUser(adminUser) });
  }

  const cleanEmail = email ? validateEmailString(email) : null;

  if (isDbReady() && cleanEmail) {
    try {
      const dbUser = await User.findOne({ email: cleanEmail });
      if (dbUser && dbUser.isAdmin && (await dbUser.matchPassword(password))) {
        const token = generateTokenAndSetCookie(req, res, dbUser._id);
        return res.json({ token, user: sanitizeUser(dbUser) });
      }
    } catch {
      // Fallback to claimed memory record check
    }
  }

  if (!claimedAdminRecord) {
    return res.status(403).json({
      message: 'No admin account has been configured yet. Complete first-run setup first.',
    });
  }

  if (cleanEmail && cleanEmail !== claimedAdminRecord.email) {
    return res.status(401).json({ message: 'Invalid admin email or password.' });
  }

  if (!verifyPassword(password, claimedAdminRecord.passwordHash)) {
    return res.status(401).json({ message: 'Invalid admin email or password.' });
  }

  const token = generateTokenAndSetCookie(req, res, claimedAdminRecord._id);
  return res.json({ token, user: sanitizeUser(claimedAdminRecord) });
};

// @desc    Register a new member account (always standard member role, never admin)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body || {};
  const cleanEmail = validateEmailString(email);

  if (!cleanEmail) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  const cleanName =
    typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : cleanEmail.split('@')[0];

  if (isDbReady()) {
    try {
      const userExists = await User.findOne({ email: cleanEmail });
      if (userExists) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        name: cleanName,
        email: cleanEmail,
        password,
        isAdmin: false, // Self-registration always enforces least-privilege member role
      });

      const token = generateTokenAndSetCookie(req, res, user._id);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (error) {
      console.warn('[DB error during register, using memory store]:', error.message);
    }
  }

  if (
    memoryUsers.some((u) => u.email === cleanEmail) ||
    (claimedAdminRecord && claimedAdminRecord.email === cleanEmail)
  ) {
    return res.status(400).json({ message: 'An account with this email already exists.' });
  }

  const newMemUser = {
    _id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(password),
    isAdmin: false, // Never elevate privilege via email matching
    shippingAddresses: [],
    createdAt: new Date().toISOString(),
  };
  memoryUsers.push(newMemUser);

  const token = generateTokenAndSetCookie(req, res, newMemUser._id);
  return res.status(201).json({ token, user: sanitizeUser(newMemUser) });
};

// @desc    Auth user & issue JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = validateEmailString(email);

  if (!cleanEmail || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Valid email and password are required.' });
  }

  // If ADMIN_PASSCODE is configured in env and matches, allow admin sign-in via main form
  const envPasscode = getEnvAdminPasscode();
  if (envPasscode && safeCompareSecret(password, envPasscode) && cleanEmail === 'admin@fitsy.studio') {
    const adminUser = buildAdminEnvUser();
    const token = generateTokenAndSetCookie(req, res, adminUser._id);
    return res.json({ token, user: sanitizeUser(adminUser) });
  }

  if (isDbReady()) {
    try {
      const user = await User.findOne({ email: cleanEmail });
      if (user && (await user.matchPassword(password))) {
        const token = generateTokenAndSetCookie(req, res, user._id);
        return res.json({ token, user: sanitizeUser(user) });
      }
    } catch (error) {
      console.warn('[DB error during login, checking memory store]:', error.message);
    }
  }

  if (claimedAdminRecord && claimedAdminRecord.email === cleanEmail) {
    if (verifyPassword(password, claimedAdminRecord.passwordHash)) {
      const token = generateTokenAndSetCookie(req, res, claimedAdminRecord._id);
      return res.json({ token, user: sanitizeUser(claimedAdminRecord) });
    }
  }

  const memoryUser = memoryUsers.find((u) => u.email === cleanEmail);
  if (memoryUser && verifyPassword(password, memoryUser.passwordHash)) {
    const token = generateTokenAndSetCookie(req, res, memoryUser._id);
    return res.json({ token, user: sanitizeUser(memoryUser) });
  }

  return res.status(401).json({ message: 'Invalid email or password.' });
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = (req, res) => {
  const isHttps = Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
  res.cookie('token', '', {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    expires: new Date(0),
    path: '/',
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile + refresh in-memory session token from HttpOnly cookie
// @route   GET /api/auth/me
// @access  Private
const getUserProfile = async (req, res) => {
  if (!req.user) {
    return res.status(404).json({ message: 'User not found' });
  }
  const freshToken = jwt.sign({ id: String(req.user._id) }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
  return res.json({
    token: freshToken,
    user: sanitizeUser(req.user),
  });
};

// @desc    Update user shipping address
// @route   PUT /api/auth/address
// @access  Private
const updateUserAddress = async (req, res) => {
  const { fullName, address, city, state, postalCode, country, phoneNumber } = req.body || {};

  if (
    typeof fullName !== 'string' ||
    typeof address !== 'string' ||
    typeof city !== 'string' ||
    typeof postalCode !== 'string' ||
    typeof country !== 'string' ||
    !fullName.trim() ||
    !address.trim() ||
    !city.trim() ||
    !postalCode.trim() ||
    !country.trim()
  ) {
    return res.status(400).json({ message: 'Complete shipping address fields are required.' });
  }

  const sanitizedAddress = {
    fullName: fullName.trim().slice(0, 120),
    address: address.trim().slice(0, 200),
    city: city.trim().slice(0, 80),
    state: typeof state === 'string' ? state.trim().slice(0, 80) : '',
    postalCode: postalCode.trim().slice(0, 24),
    country: country.trim().slice(0, 80),
    phoneNumber: typeof phoneNumber === 'string' ? phoneNumber.trim().slice(0, 32) : '',
  };

  if (isDbReady()) {
    try {
      const user = await User.findById(req.user._id);
      if (user) {
        if (!user.shippingAddresses) user.shippingAddresses = [];
        user.shippingAddresses.push(sanitizedAddress);
        const updatedUser = await user.save();
        return res.json({ user: sanitizeUser(updatedUser) });
      }
    } catch (error) {
      console.warn('[DB error during address update]:', error.message);
    }
  }

  const memUser = getMemoryUserById(req.user._id);
  if (memUser) {
    if (!memUser.shippingAddresses) memUser.shippingAddresses = [];
    memUser.shippingAddresses.push(sanitizedAddress);
    return res.json({ user: sanitizeUser(memUser) });
  }

  return res.status(404).json({ message: 'User not found' });
};

// @desc    Get all registered users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
const getAllUsers = async (_req, res) => {
  if (isDbReady()) {
    try {
      const users = await User.find({}).select('-password').sort({ createdAt: -1 });
      if (users && users.length > 0) {
        return res.json(users);
      }
    } catch (error) {
      console.warn('[DB error during getAllUsers]:', error.message);
    }
  }

  const list = [...(claimedAdminRecord ? [claimedAdminRecord] : []), ...memoryUsers];
  return res.json(
    list.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      isAdmin: Boolean(u.isAdmin),
      createdAt: u.createdAt || new Date().toISOString(),
    }))
  );
};

const getMemoryUserById = (id) => {
  const target = String(id);
  if (target === 'user_admin_env' && getEnvAdminPasscode()) {
    return buildAdminEnvUser();
  }
  if (claimedAdminRecord && String(claimedAdminRecord._id) === target) {
    return claimedAdminRecord;
  }
  return memoryUsers.find((u) => String(u._id) === target);
};

module.exports = {
  getAdminStatus,
  setupInitialAdmin,
  loginAdmin,
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserAddress,
  getAllUsers,
  getMemoryUserById,
};