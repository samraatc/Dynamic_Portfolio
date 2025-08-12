import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaCode } from 'react-icons/fa';

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || "http://localhost:5000/api";

const Skill = () => {
  const [skills, setSkills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [stats, setStats] = useState({
    totalSkills: 0,
    averageProficiency: 0,
    categoriesCount: 0,
    averageYears: 0,
  });
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Frontend',
    proficiency: 50,
    yearsOfExperience: 1,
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

  const fetchSkills = async () => {
    try {
      setIsLoading(true);
      const data = await fetchAPI(`${API_ENDPOINT}/skills?isActive=true&limit=1000`);
      if (data.success) {
        setSkills(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch skills');
      }
    } catch (err) {
      setError(err.message);
      console.error('API Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSkillStats = async () => {
    try {
      const data = await fetchAPI(`${API_ENDPOINT}/skills/stats/overview`);
      if (data.success) {
        const d = data.data;
        setStats({
          totalSkills: d.totalSkills,
          averageProficiency: d.averageProficiency,
          categoriesCount: d.categories.length,
          averageYears: Math.round(
            skills.reduce((sum, skill) => sum + skill.yearsOfExperience, 0) / (skills.length || 1)
          ),
        });
      } else {
        throw new Error(data.message || 'Failed to fetch skill stats');
      }
    } catch (err) {
      console.error('Stats Error:', err);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  useEffect(() => {
    if (skills.length > 0) {
      fetchSkillStats();
    } else {
      setStats({
        totalSkills: 0,
        averageProficiency: 0,
        categoriesCount: 0,
        averageYears: 0,
      });
    }
  }, [skills]);

  const handleAddSkill = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: 'Frontend',
      proficiency: 50,
      yearsOfExperience: 1,
      description: '',
    });
    setShowAddModal(true);
  };

  const handleEditSkill = (skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name || '',
      category: skill.category || 'Frontend',
      proficiency: skill.proficiency || 50,
      yearsOfExperience: skill.yearsOfExperience || 1,
      description: skill.description || '',
    });
    setShowAddModal(true);
  };

  const handleDeleteSkill = async (id) => {
    if (window.confirm('Are you sure you want to delete this skill?')) {
      try {
        const data = await deleteAPI(`${API_ENDPOINT}/skills/${id}`);
        if (data.success) {
          setSkills((prev) => prev.filter((skill) => skill._id !== id));
          await fetchSkillStats();
          showToast('success', 'Skill deleted successfully');
        } else {
          throw new Error(data.message || 'Failed to delete skill');
        }
      } catch (err) {
        setError(err.message);
        showToast('error', `Delete failed: ${err.message}`);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const skillData = {
      ...formData,
      proficiency: parseInt(formData.proficiency, 10),
      yearsOfExperience: parseFloat(formData.yearsOfExperience),
      isActive: true,
    };

    try {
      let data;
      if (editingSkill) {
        data = await sendAPI(`${API_ENDPOINT}/skills/${editingSkill._id}`, 'PUT', skillData);
      } else {
        data = await sendAPI(`${API_ENDPOINT}/skills`, 'POST', skillData);
      }

      if (data.success) {
        await fetchSkills();
        setShowAddModal(false);
        setEditingSkill(null);
        showToast('success', editingSkill ? 'Skill updated successfully' : 'Skill added successfully');
      } else {
        throw new Error(data.message || 'Failed to save skill');
      }
    } catch (err) {
      setError(err.message);
      showToast('error', `Save failed: ${err.message}`);
    }
  };

  const handleCancel = () => {
    setShowAddModal(false);
    setEditingSkill(null);
    showToast('info', 'Operation cancelled');
  };

  const getCategoryColor = (category) => {
    const categoryLower = category.toLowerCase();
    switch (categoryLower) {
      case 'frontend':
        return 'bg-blue-100 text-blue-800';
      case 'backend':
        return 'bg-green-100 text-green-800';
      case 'design':
        return 'bg-purple-100 text-purple-800';
      case 'tools':
        return 'bg-orange-100 text-orange-800';
      case 'database':
        return 'bg-amber-100 text-amber-800';
      case 'devops':
        return 'bg-teal-100 text-teal-800';
      case 'mobile':
        return 'bg-cyan-100 text-cyan-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProficiencyColor = (proficiency) => {
    if (proficiency >= 90) return 'bg-green-500';
    if (proficiency >= 80) return 'bg-blue-500';
    if (proficiency >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const categories = [...new Set(skills.map((skill) => skill.category))];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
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
        <div className="mt-4">
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 relative">
      {/* Toast popup */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded shadow-lg text-white ${
            toast.type === 'success'
              ? 'bg-green-600'
              : toast.type === 'error'
              ? 'bg-red-600'
              : 'bg-blue-600'
          }`}
          role="alert"
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Skills Management</h1>
          <p className="text-gray-600">Manage your technical skills and expertise</p>
        </div>
        <button
          onClick={handleAddSkill}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          aria-label="Add Skill"
        >
          <FaPlus className="mr-2" />
          Add Skill
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaCode className="text-blue-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Skills</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSkills}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FaCode className="text-green-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Proficiency</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageProficiency}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaCode className="text-purple-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-gray-900">{stats.categoriesCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FaCode className="text-orange-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Years Experience</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageYears}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Skills by Category */}
      {categories.map((category) => {
        const categorySkills = skills.filter((skill) => skill.category === category);
        if (categorySkills.length === 0) return null;

        return (
          <div key={category} className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{category} Skills</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categorySkills.map((skill) => (
                <div key={skill._id} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{skill.name}</h3>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(
                          skill.category
                        )}`}
                      >
                        {skill.category}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditSkill(skill)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                        aria-label={`Edit skill: ${skill.name}`}
                        type="button"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteSkill(skill._id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                        aria-label={`Delete skill: ${skill.name}`}
                        type="button"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Proficiency</span>
                        <span>{skill.proficiency}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProficiencyColor(skill.proficiency)}`}
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Years of Experience</span>
                      <span>{skill.yearsOfExperience} years</span>
                    </div>

                    <div className="text-sm text-gray-600">
                      <p>{skill.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 shadow-lg">
            <h3 id="modal-title" className="text-lg font-semibold mb-4">
              {editingSkill ? 'Edit Skill' : 'Add New Skill'}
            </h3>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="skill-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Skill Name
                </label>
                <input
                  id="skill-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="skill-category"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Category
                  </label>
                  <select
                    id="skill-category"
                    name="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Database">Database</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Design">Design</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="skill-proficiency"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Proficiency (%)
                  </label>
                  <input
                    id="skill-proficiency"
                    type="number"
                    name="proficiency"
                    min="0"
                    max="100"
                    value={formData.proficiency}
                    onChange={(e) => setFormData({ ...formData, proficiency: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="skill-years"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Years of Experience
                </label>
                <input
                  id="skill-years"
                  type="number"
                  name="yearsOfExperience"
                  min="0"
                  step="0.5"
                  value={formData.yearsOfExperience}
                  onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="skill-description"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Description
                </label>
                <textarea
                  id="skill-description"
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
                  {editingSkill ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Skill;
