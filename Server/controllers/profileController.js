// controllers/profileController.js
import Profile from '../models/Profile.js';
import { deleteFile } from '../utils/fileHelper.js';
import { validationResult } from 'express-validator';

class ProfileController {
  // Get user profile
  async getProfile(req, res) {
    try {
      const userId = req.user.id; // From auth middleware
      
      let profile = await Profile.findOne({ userId });
      
      if (!profile) {
        // Create default profile if doesn't exist
        profile = new Profile({
          userId,
          personalInfo: {
            name: req.user.name || 'User Name',
            title: 'Professional Title',
            location: 'Location',
            email: req.user.email || '',
            phone: '+1 (000) 000-0000',
            experience: '0+ years',
            projects: '0+',
            clients: '0+',
            social: {
              github: '',
              linkedin: '',
              twitter: ''
            },
            aboutMe1: '',
            aboutMe2: '',
            aboutMe3: ''
          },
          skills: {
            frontend: [],
            backend: [],
            design: [],
            tools: []
          },
          experience: [],
          education: []
        });
        
        await profile.save();
      }
      
      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: profile
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Update or create profile
  async updateProfile(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      let profile = await Profile.findOne({ userId });

      // Parse JSON data from form-data
      const profileData = {
        personalInfo: JSON.parse(req.body.personalInfo || '{}'),
        skills: JSON.parse(req.body.skills || '{}'),
        experience: JSON.parse(req.body.experience || '[]'),
        education: JSON.parse(req.body.education || '[]')
      };

      // Handle file uploads
      if (req.files) {
        // Handle profile image
        if (req.files.profileImage && req.files.profileImage[0]) {
          const profileImage = req.files.profileImage[0];
          
          // Delete old profile image if exists
          if (profile?.personalInfo?.profileImage?.filename) {
            await deleteFile(`uploads/images/${profile.personalInfo.profileImage.filename}`);
          }
          
          profileData.personalInfo.profileImage = {
            filename: profileImage.filename,
            originalName: profileImage.originalname,
            mimetype: profileImage.mimetype,
            size: profileImage.size,
            path: profileImage.path,
            url: `/uploads/images/${profileImage.filename}`
          };
        }

        // Handle resume file
        if (req.files.resumeFile && req.files.resumeFile[0]) {
          const resumeFile = req.files.resumeFile[0];
          
          // Delete old resume if exists
          if (profile?.personalInfo?.resumeFile?.filename) {
            await deleteFile(`uploads/documents/${profile.personalInfo.resumeFile.filename}`);
          }
          
          profileData.personalInfo.resumeFile = {
            filename: resumeFile.filename,
            originalName: resumeFile.originalname,
            mimetype: resumeFile.mimetype,
            size: resumeFile.size,
            path: resumeFile.path,
            url: `/uploads/documents/${resumeFile.filename}`
          };
        }
      }

      if (profile) {
        // Update existing profile
        profile = await Profile.findOneAndUpdate(
          { userId },
          { $set: profileData },
          { 
            new: true, 
            runValidators: true,
            upsert: true
          }
        );
      } else {
        // Create new profile
        profile = new Profile({
          userId,
          ...profileData
        });
        await profile.save();
      }

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: profile
      });

    } catch (error) {
      console.error('Error updating profile:', error);

      // Clean up uploaded files if error occurs
      if (req.files) {
        Object.values(req.files).flat().forEach(file => {
          deleteFile(file.path).catch(console.error);
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error updating profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Delete profile
  async deleteProfile(req, res) {
    try {
      const userId = req.user.id;
      const profile = await Profile.findOne({ userId });

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      // Delete associated files
      if (profile.personalInfo.profileImage?.filename) {
        await deleteFile(`uploads/images/${profile.personalInfo.profileImage.filename}`);
      }
      
      if (profile.personalInfo.resumeFile?.filename) {
        await deleteFile(`uploads/documents/${profile.personalInfo.resumeFile.filename}`);
      }

      await Profile.findOneAndDelete({ userId });

      res.status(200).json({
        success: true,
        message: 'Profile deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting profile:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get public profile by user ID (for viewing other profiles)
  async getPublicProfile(req, res) {
    try {
      const { userId } = req.params;
      
      const profile = await Profile.findOne({ userId })
        .select('-__v -updatedAt'); // Exclude sensitive fields
      
      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Public profile retrieved successfully',
        data: profile
      });

    } catch (error) {
      console.error('Error fetching public profile:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
}

const profileController = new ProfileController();
export default profileController;
