// routes/profileRoutes.js
import express from 'express';
import profileController from '../controllers/profileController.js';
import auth from '../middleware/auth.js';
import { validateProfile } from '../middleware/validation.js';
import { uploadFields, handleUploadErrors } from '../middleware/upload.js';

const router = express.Router();

/**
 * @route   GET /api/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get('/', auth, profileController.getProfile);

/**
 * @route   POST /api/profile
 * @desc    Create or update user profile
 * @access  Private
 */
router.post('/', 
  auth, 
  uploadFields, 
  handleUploadErrors,
  validateProfile,
  profileController.updateProfile
);

/**
 * @route   PUT /api/profile
 * @desc    Update user profile (alias for POST)
 * @access  Private
 */
router.put('/', 
  auth, 
  uploadFields, 
  handleUploadErrors,
  validateProfile,
  profileController.updateProfile
);

/**
 * @route   DELETE /api/profile
 * @desc    Delete user profile
 * @access  Private
 */
router.delete('/', auth, profileController.deleteProfile);

/**
 * @route   GET /api/profile/public/:userId
 * @desc    Get public profile by user ID
 * @access  Public
 */
router.get('/public/:userId', profileController.getPublicProfile);

export default router;
