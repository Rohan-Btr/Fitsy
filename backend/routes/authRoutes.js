const express = require('express');
const router = express.Router();
const {
  getAdminStatus,
  setupInitialAdmin,
  loginAdmin,
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserAddress,
  getAllUsers,
} = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/admin/status', getAdminStatus);
router.post('/admin/setup', setupInitialAdmin);
router.post('/admin/login', loginAdmin);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getUserProfile);
router.put('/address', protect, updateUserAddress);
router.get('/users', protect, admin, getAllUsers);

module.exports = router;
