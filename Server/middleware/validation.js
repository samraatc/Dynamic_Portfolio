// middleware/validation.js
import Joi from 'joi';

// Profile validation schemas
const profileValidationSchemas = {
  personalInfo: Joi.object({
    name: Joi.string().min(2).max(50).required().messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 50 characters',
      'any.required': 'Name is required'
    }),
    title: Joi.string().max(100).required().messages({
      'string.max': 'Title cannot exceed 100 characters',
      'any.required': 'Title is required'
    }),
    location: Joi.string().max(100).required().messages({
      'string.max': 'Location cannot exceed 100 characters',
      'any.required': 'Location is required'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required().messages({
      'string.pattern.base': 'Please provide a valid phone number',
      'any.required': 'Phone is required'
    }),
    experience: Joi.string().optional(),
    projects: Joi.string().optional(),
    clients: Joi.string().optional(),
    social: Joi.object({
      github: Joi.string().uri().optional().allow(''),
      linkedin: Joi.string().uri().optional().allow(''),
      twitter: Joi.string().uri().optional().allow('')
    }).optional(),
    aboutMe1: Joi.string().max(1000).optional().allow(''),
    aboutMe2: Joi.string().max(1000).optional().allow(''),
    aboutMe3: Joi.string().max(1000).optional().allow('')
  }),

  skills: Joi.object({
    frontend: Joi.array().items(Joi.string().max(50)).default([]),
    backend: Joi.array().items(Joi.string().max(50)).default([]),
    design: Joi.array().items(Joi.string().max(50)).default([]),
    tools: Joi.array().items(Joi.string().max(50)).default([])
  }),

  experience: Joi.array().items(
    Joi.object({
      title: Joi.string().max(100).required(),
      company: Joi.string().max(100).required(),
      period: Joi.string().max(50).required(),
      description: Joi.string().max(1000).required()
    })
  ).default([]),

  education: Joi.array().items(
    Joi.object({
      degree: Joi.string().max(100).required(),
      institution: Joi.string().max(100).required(),
      period: Joi.string().max(50).required(),
      description: Joi.string().max(500).optional().allow('')
    })
  ).default([])
};

// Validation middleware factory
const validateProfile = (req, res, next) => {
  try {
    // Parse JSON fields from multipart form data
    const personalInfo = req.body.personalInfo ? JSON.parse(req.body.personalInfo) : {};
    const skills = req.body.skills ? JSON.parse(req.body.skills) : {};
    const experience = req.body.experience ? JSON.parse(req.body.experience) : [];
    const education = req.body.education ? JSON.parse(req.body.education) : [];

    // Validate each section
    const validationErrors = [];

    // Validate personal info
    const { error: personalInfoError } = profileValidationSchemas.personalInfo.validate(personalInfo, {
      abortEarly: false
    });
    if (personalInfoError) {
      validationErrors.push(...personalInfoError.details.map(detail => ({
        field: `personalInfo.${detail.path.join('.')}`,
        message: detail.message
      })));
    }

    // Validate skills
    const { error: skillsError } = profileValidationSchemas.skills.validate(skills, {
      abortEarly: false
    });
    if (skillsError) {
      validationErrors.push(...skillsError.details.map(detail => ({
        field: `skills.${detail.path.join('.')}`,
        message: detail.message
      })));
    }

    // Validate experience
    const { error: experienceError } = profileValidationSchemas.experience.validate(experience, {
      abortEarly: false
    });
    if (experienceError) {
      validationErrors.push(...experienceError.details.map(detail => ({
        field: `experience.${detail.path.join('.')}`,
        message: detail.message
      })));
    }

    // Validate education
    const { error: educationError } = profileValidationSchemas.education.validate(education, {
      abortEarly: false
    });
    if (educationError) {
      validationErrors.push(...educationError.details.map(detail => ({
        field: `education.${detail.path.join('.')}`,
        message: detail.message
      })));
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    next();
  } catch (error) {
    console.error('Validation middleware error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body',
      error: error.message
    });
  }
};

export { validateProfile, profileValidationSchemas };
export default validateProfile;
