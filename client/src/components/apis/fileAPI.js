// api/fileAPI.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; // Update with your backend URL

const fileAPI = {
  // Upload resume
  uploadResume: async (formData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/upload-resume`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload resume');
    }
  },

  // Upload avatar
  uploadAvatar: async (formData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/upload-avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload avatar');
    }
  },

  // Delete resume
  deleteResume: async (resumeId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/user/resume/${resumeId}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete resume');
    }
  },

  // Delete avatar
  deleteAvatar: async (avatarId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/user/avatar/${avatarId}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete avatar');
    }
  }
};

export { fileAPI };
