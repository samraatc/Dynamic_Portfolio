import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaBriefcase } from 'react-icons/fa';

const Experience = () => {
  const [experience, setExperience] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    id: null,
    title: '',
    company: '',
    period: '',
    description: '',
    location: '',
    type: 'full-time',
    status: 'current',
  });

  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: '' });

  // Load experiences from backend on mount - replace with your API URL
  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      setLoading(true);
      // Replace URL below with your backend API endpoint
      const response = await fetch('/api/experience');
      if (!response.ok) throw new Error('Failed to fetch experience data');
      const data = await response.json();
      setExperience(data);
    } catch (error) {
      setNotification({ message: 'Failed to load experiences', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'current':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'full-time':
        return 'bg-purple-100 text-purple-800';
      case 'part-time':
        return 'bg-orange-100 text-orange-800';
      case 'contract':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Show notification for 3 sec
  useEffect(() => {
    if(notification.message !== ''){
      const timer = setTimeout(() => setNotification({ message: '', type: '' }), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const resetForm = () => {
    setFormData({
      id: null,
      title: '',
      company: '',
      period: '',
      description: '',
      location: '',
      type: 'full-time',
      status: 'current',
    });
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (exp) => {
    setFormData({ ...exp });
    setShowModal(true);
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm('Are you sure you want to delete this experience record?')) return;
    
    try {
      // Replace with your DELETE API
      const response = await fetch(`/api/experience/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      setExperience(experience.filter(exp => exp.id !== id));
      setNotification({ message: 'Experience deleted successfully', type: 'success' });
    } catch {
      setNotification({ message: 'Failed to delete experience', type: 'error' });
    }
  };

  // Controlled input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Submit form handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    const { title, company, period, description, location, type, status } = formData;

    // Basic validation
    if (!title || !company || !period || !description || !location) {
      setNotification({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    try {
      // Differentiate between create and update
      const url = formData.id ? `/api/experience/${formData.id}` : '/api/experience';
      const method = formData.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Save failed');

      const savedExp = await response.json();

      if(formData.id){ // update
        setExperience(prev =>
          prev.map(exp => (exp.id === savedExp.id ? savedExp : exp))
        );
        setNotification({ message: 'Experience updated successfully', type: 'success' });
      } else { // create new
        setExperience(prev => [...prev, savedExp]);
        setNotification({ message: 'Experience added successfully', type: 'success' });
      }

      setShowModal(false);
      resetForm();
    } catch {
      setNotification({ message: 'Failed to save experience', type: 'error' });
    }
  };

  // Calculated stats:
  const totalPositions = experience.length;
  const currentCount = experience.filter(e => e.status === 'current').length;
  const fullTimeCount = experience.filter(e => e.type === 'full-time').length;
  const yearsExperience = 5; // You can calculate dynamically if you want

  return (
    <div className="p-6 relative">
      {/* Notification */}
      {notification.message && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded shadow-lg text-white ${
          notification.type === 'success'
            ? 'bg-green-600'
            : 'bg-red-600'
        }`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Experience Management</h1>
          <p className="text-gray-600">Manage your work experience and professional background</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <FaPlus className="mr-2" />
          Add Experience
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaBriefcase className="text-blue-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Positions</p>
              <p className="text-2xl font-bold text-gray-900">{totalPositions}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FaBriefcase className="text-green-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Current</p>
              <p className="text-2xl font-bold text-gray-900">{currentCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaBriefcase className="text-purple-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Full-time</p>
              <p className="text-2xl font-bold text-gray-900">{fullTimeCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FaBriefcase className="text-orange-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Years Experience</p>
              <p className="text-2xl font-bold text-gray-900">{yearsExperience}+</p>
            </div>
          </div>
        </div>
      </div>

      {/* Experience Timeline */}
      <div className="space-y-6">
        {loading ? (
          <div>Loading experiences...</div>
        ) : (
          experience.map(exp => (
            <div key={exp.id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{exp.title}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(exp.status)}`}>
                      {exp.status}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(exp.type)}`}>
                      {exp.type}
                    </span>
                  </div>
                  <p className="text-blue-600 font-medium">{exp.company}</p>
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <span>{exp.location}</span>
                    <span className="mx-2">•</span>
                    <span>{exp.period}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => openEditModal(exp)}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                    aria-label="Edit Experience"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDeleteExperience(exp.id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                    aria-label="Delete Experience"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
              
              <div className="text-gray-600 leading-relaxed whitespace-pre-line">{exp.description}</div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl shadow-lg overflow-auto max-h-[90vh]">
            <h3 className="text-lg font-semibold mb-4">{formData.id ? 'Edit Experience' : 'Add New Experience'}</h3>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Job Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
                  Company <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
                    Period <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="period"
                    name="period"
                    placeholder="e.g., 2022 - Present"
                    value={formData.period}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    placeholder="e.g., San Francisco, CA"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="current">Current</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {formData.id ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Experience;
