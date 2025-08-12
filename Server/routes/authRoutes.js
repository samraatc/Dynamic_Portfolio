// routes/authRoutes.js
import express from 'express';
import { body } from 'express-validator';
import { adminLogin, registerAdmin, logout, getCurrentUser } from '../controllers/authController.js';
import auth from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Validation middleware
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
];

// Routes
router.post('/admin/login', loginValidation, validate, adminLogin);
router.post('/admin/register', registerValidation, validate, registerAdmin);
router.post('/logout', auth, logout);
router.get('/me', auth, getCurrentUser);

export default router;
