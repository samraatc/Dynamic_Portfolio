// api/userAPI.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; // Update with your backend URL

const userAPI = {
  // Get user data
  getUser: async (userId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user data');
    }
  },

  // Update user data
  updateUser: async (userId, userData) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/user/${userId}`, userData);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update user data');
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/user/${userId}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete user');
    }
  },

  // Create new user
  createUser: async (userData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/user`, userData);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create user');
    }
  }
};

export { userAPI };
