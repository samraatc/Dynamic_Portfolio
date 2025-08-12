import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaGraduationCap } from 'react-icons/fa';

const API_ENDPOINT =
  import.meta.env.VITE_API_ENDPOINT || "http://localhost:4000/api/education";

// Toast Component (styled like Project's version)
function Toast({ type = "success", message, onClose }) {
  const color =
    type === "success"
      ? "bg-green-600"
      : type === "error"
      ? "bg-red-600"
      : "bg-blue-600";
  return (
    <div
      className={`fixed top-6 right-6 z-[9999] px-4 py-3 rounded shadow-xl text-white ${color} flex items-center transition-all`}
      role="alert"
    >
      <span className="mr-2">{message}</span>
      <button className="ml-4" onClick={onClose} aria-label="Close">
        <span className="text-xl">&times;</span>
      </button>
    </div>
  );
}

const Education = () => {
  const [education, setEducation] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [stats, setStats] = useState({
    totalDegrees: 0,
    completedDegrees: 0,
    averageGPA: 0,
  });
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    degree: '',
    institution: '',
    period: '',
    gpa: '',
    status: 'completed',
    description: '',
  });

  // Toast helper
  const showToast = (type, message, duration = 3500) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), duration);
  };

  // Helper function for GET requests
  const fetchAPI = async (url) => {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return res.json();
  };

  // Helper for DELETE requests
  const deleteAPI = async (url) => {
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return res.json();
  };

  // Helper for POST/PUT requests
  const sendAPI = async (url, method, body) => {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return res.json();
  };

  const fetchEducation = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchAPI(`${API_ENDPOINT}?isActive=true&limit=1000`);
      if (data.success) {
        setEducation(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch education records');
      }
    } catch (err) {
      setError(err.message);
      console.error('API Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics: total degrees, completed, and average GPA
  const calculateStats = () => {
    const totalDegrees = education.length;
    const completedDegrees = education.filter((edu) => edu.status === 'completed').length;
    const totalGPA = education.reduce((sum, edu) => {
      const gpaValue = parseFloat(edu.gpa?.split('/')[0]);
      return sum + (isNaN(gpaValue) ? 0 : gpaValue);
    }, 0);
    const averageGPA = totalDegrees ? (totalGPA / totalDegrees).toFixed(2) : 0;

    setStats({ totalDegrees, completedDegrees, averageGPA });
  };

  useEffect(() => {
    fetchEducation();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [education]);

  const handleAddEducation = () => {
    setFormData({
      degree: '',
      institution: '',
      period: '',
      gpa: '',
      status: 'completed',
      description: '',
    });
    setEditingEducation(null);
    setShowAddModal(true);
  };

  const handleEditEducation = (edu) => {
    setFormData({
      degree: edu.degree || '',
      institution: edu.institution || '',
      period: edu.period || '',
      gpa: edu.gpa || '',
      status: edu.status || 'completed',
      description: edu.description || '',
    });
    setEditingEducation(edu);
    setShowAddModal(true);
  };

  const handleDeleteEducation = async (id) => {
    if (window.confirm('Are you sure you want to delete this education record?')) {
      try {
        const data = await deleteAPI(`${API_ENDPOINT}/${id}`);
        if (data.success) {
          setEducation((prev) => prev.filter((edu) => edu._id !== id));
          showToast('success', 'Education deleted successfully');
        } else {
          throw new Error(data.message || 'Failed to delete education');
        }
      } catch (err) {
        setError(err.message);
        showToast('error', `Delete failed: ${err.message}`);
      }
    }
  };

  // Status badge color helper (consistency with Project component)
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation for GPA format (e.g. 3.8/4.0)
    if (!/^\d*\.?\d+\/\d*\.?\d+$/.test(formData.gpa)) {
      showToast('error', 'GPA must be in format "X.X/Y.Y", e.g., 3.8/4.0');
      return;
    }

    try {
      let data;
      if (editingEducation) {
        data = await sendAPI(`${API_ENDPOINT}/${editingEducation._id}`, 'PUT', formData);
      } else {
        data = await sendAPI(API_ENDPOINT, 'POST', formData);
      }

      if (data.success) {
        await fetchEducation();
        setShowAddModal(false);
        setEditingEducation(null);
        showToast('success', editingEducation ? 'Education updated successfully' : 'Education added successfully');
      } else {
        throw new Error(data.message || 'Failed to save education');
      }
    } catch (err) {
      setError(err.message);
      showToast('error', `Save failed: ${err.message}`);
    }
  };

  const handleCancel = () => {
    setShowAddModal(false);
    setEditingEducation(null);
    showToast('info', 'Operation cancelled');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
          <button
            onClick={() => setError(null)}
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
            aria-label="Close"
          >
            <span className="text-2xl">&times;</span>
          </button>
        </div>
        <div className="mt-4 flex justify-center">
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto relative">
      {/* Toast popup */}
      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl font-bold text-gray-900">Education Management</h1>
          <p className="text-gray-600">Manage your educational background and qualifications</p>
        </div>
        <button
          onClick={handleAddEducation}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors shadow-md"
          aria-label="Add Education"
          type="button"
        >
          <FaPlus className="mr-2" />
          Add Education
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Total Degrees', value: stats.totalDegrees, color: 'blue' },
          { label: 'Completed', value: stats.completedDegrees, color: 'green' },
          { label: 'Average GPA', value: stats.averageGPA, color: 'purple' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl p-6 shadow-lg flex items-center">
            <div className={`p-3 rounded-lg bg-${color}-100`}>
              <FaGraduationCap className={`text-${color}-600 text-xl`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Education Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {education.map((edu) => (
          <div key={edu._id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{edu.degree}</h3>
                <p className="text-blue-600 font-medium">{edu.institution}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEditEducation(edu)}
                  className="text-blue-600 hover:text-blue-900 transition-colors"
                  aria-label={`Edit ${edu.degree}`}
                  type="button"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => handleDeleteEducation(edu._id)}
                  className="text-red-600 hover:text-red-900 transition-colors"
                  aria-label={`Delete ${edu.degree}`}
                  type="button"
                >
                  <FaTrash />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-gray-600">
              <div className="flex items-center text-sm">
                <span className="font-medium mr-2">Period:</span>
                {edu.period}
              </div>
              <div className="flex items-center text-sm">
                <span className="font-medium mr-2">GPA:</span>
                {edu.gpa}
              </div>
              <div className="flex items-center text-sm">
                <span className="font-medium mr-2">Status:</span>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                    edu.status
                  )}`}
                >
                  {edu.status}
                </span>
              </div>
              <div className="text-sm">
                <span className="font-medium">Description:</span>
                <p className="mt-1 whitespace-pre-wrap">{edu.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl shadow-lg max-h-[90vh] overflow-y-auto">
            <h3 id="modal-title" className="text-lg font-semibold mb-4">
              {editingEducation ? 'Edit Education' : 'Add New Education'}
            </h3>
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="degree" className="block text-sm font-medium text-gray-700 mb-2">
                  Degree
                </label>
                <input
                  id="degree"
                  type="text"
                  name="degree"
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  autoFocus={!editingEducation}
                />
              </div>
              <div>
                <label htmlFor="institution" className="block text-sm font-medium text-gray-700 mb-2">
                  Institution
                </label>
                <input
                  id="institution"
                  type="text"
                  name="institution"
                  value={formData.institution}
                  onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
                    Period
                  </label>
                  <input
                    id="period"
                    type="text"
                    name="period"
                    placeholder="e.g., 2017 - 2019"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="gpa" className="block text-sm font-medium text-gray-700 mb-2">
                    GPA
                  </label>
                  <input
                    id="gpa"
                    type="text"
                    name="gpa"
                    placeholder="e.g., 3.8/4.0"
                    value={formData.gpa}
                    onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="completed">Completed</option>
                  <option value="in-progress">In Progress</option>
                </select>
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingEducation ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Education;
