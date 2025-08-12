// models/Profile.js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const profileSchema = new Schema({
  // Personal Information
  personalInfo: {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      match: [
        /^[\+]?[1-9][\d]{0,15}$/,
        'Please provide a valid phone number'
      ]
    },
    experience: {
      type: String,
      default: '0+ years'
    },
    projects: {
      type: String,
      default: '0+'
    },
    clients: {
      type: String,
      default: '0+'
    },
    profileImage: {
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      path: String,
      url: String
    },
    resumeFile: {
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      path: String,
      url: String
    },
    social: {
      github: {
        type: String,
        validate: {
          validator: function(v) {
            return !v || /^https?:\/\/(www\.)?github\.com\//.test(v);
          },
          message: 'Please provide a valid GitHub URL'
        }
      },
      linkedin: {
        type: String,
        validate: {
          validator: function(v) {
            return !v || /^https?:\/\/(www\.)?linkedin\.com\/in\//.test(v);
          },
          message: 'Please provide a valid LinkedIn URL'
        }
      },
      twitter: {
        type: String,
        validate: {
          validator: function(v) {
            return !v || /^https?:\/\/(www\.)?twitter\.com\//.test(v);
          },
          message: 'Please provide a valid Twitter URL'
        }
      }
    },
    aboutMe1: {
      type: String,
      maxlength: [1000, 'About section cannot exceed 1000 characters']
    },
    aboutMe2: {
      type: String,
      maxlength: [1000, 'About section cannot exceed 1000 characters']
    },
    aboutMe3: {
      type: String,
      maxlength: [1000, 'About section cannot exceed 1000 characters']
    }
  },

  // Skills
  skills: {
    frontend: [{
      type: String,
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters']
    }],
    backend: [{
      type: String,
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters']
    }],
    design: [{
      type: String,
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters']
    }],
    tools: [{
      type: String,
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters']
    }]
  },

  // Experience
  experience: [{
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    period: {
      type: String,
      required: [true, 'Period is required'],
      trim: true,
      maxlength: [50, 'Period cannot exceed 50 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    }
  }],

  // Education
  education: [{
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true,
      maxlength: [100, 'Degree cannot exceed 100 characters']
    },
    institution: {
      type: String,
      required: [true, 'Institution is required'],
      trim: true,
      maxlength: [100, 'Institution cannot exceed 100 characters']
    },
    period: {
      type: String,
      required: [true, 'Period is required'],
      trim: true,
      maxlength: [50, 'Period cannot exceed 50 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    }
  }],

  // Meta information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
profileSchema.index({ userId: 1 });
profileSchema.index({ 'personalInfo.email': 1 });

// Virtual for profile image URL
profileSchema.virtual('personalInfo.profileImage.fullUrl').get(function() {
  if (this.personalInfo.profileImage && this.personalInfo.profileImage.path) {
    return `${process.env.BASE_URL}/uploads/images/${this.personalInfo.profileImage.filename}`;
  }
  return null;
});

// Virtual for resume file URL
profileSchema.virtual('personalInfo.resumeFile.fullUrl').get(function() {
  if (this.personalInfo.resumeFile && this.personalInfo.resumeFile.path) {
    return `${process.env.BASE_URL}/uploads/documents/${this.personalInfo.resumeFile.filename}`;
  }
  return null;
});

// Pre-save middleware to clean empty strings
profileSchema.pre('save', function(next) {
  // Clean empty skills
  ['frontend', 'backend', 'design', 'tools'].forEach(category => {
    this.skills[category] = this.skills[category].filter(skill => 
      skill && skill.trim().length > 0
    );
  });
  
  // Clean empty experience entries
  this.experience = this.experience.filter(exp => 
    exp.title && exp.company && exp.period && exp.description
  );
  
  // Clean empty education entries
  this.education = this.education.filter(edu => 
    edu.degree && edu.institution && edu.period
  );
  
  next();
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
