import React, { useState, useEffect, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaExternalLinkAlt, FaCode } from 'react-icons/fa';

const API_ENDPOINT =
  import.meta.env.VITE_API_ENDPOINT || "http://localhost:4000/api/projects";

// Toast Component
function Toast({ type = "success", message, onClose }) {
  const color =
    type === "success"
      ? "bg-green-600"
      : type === "error"
      ? "bg-red-600"
      : "bg-blue-600";
  return (
    <div className={`fixed top-6 right-6 z-[9999] px-4 py-3 rounded shadow-xl text-white ${color} flex items-center transition-all`}>
      <span className="mr-2">{message}</span>
      <button className="ml-4" onClick={onClose}>
        <span className="text-xl">&times;</span>
      </button>
    </div>
  );
}

const Project = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    technologies: '',
    category: 'web-app',
    status: 'completed',
    liveUrl: '',
    githubUrl: '',
    demoUrl: '',
    client: '',
    teamSize: '',
    role: '',
    featured: false
  });

  const [selectedFiles, setSelectedFiles] = useState({
    thumbnail: null,
    images: []
  });

  const [uploadProgress, setUploadProgress] = useState(0);

  // ---- Toast State and Helper ----
  const [toast, setToast] = useState(null); // { type, message }
  const showToast = (type, message, duration = 2400) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), duration);
  };
  // ---- END Toast State and Helper ----

  // Fetch all projects
  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(API_ENDPOINT);
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(data.data);
      } else {
        setError('Failed to load projects');
        showToast('error', 'Failed to load projects');
      }
    } catch (err) {
      setError('Error fetching projects');
      showToast('error', 'Error fetching projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Add Project Button
  const handleAddProject = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      description: '',
      shortDescription: '',
      technologies: '',
      category: 'web-app',
      status: 'completed',
      liveUrl: '',
      githubUrl: '',
      demoUrl: '',
      client: '',
      teamSize: '',
      role: '',
      featured: false
    });
    setSelectedFiles({ thumbnail: null, images: [] });
    setShowAddModal(true);
    setUploadProgress(0);
    setError('');
  };

  // Edit Project Button
  const handleEditProject = (project) => {
    setEditingProject(project);
    setFormData({
      title: project.title || '',
      description: project.description || '',
      shortDescription: project.shortDescription || '',
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      category: project.category || 'web-app',
      status: project.status || 'completed',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      demoUrl: project.demoUrl || '',
      client: project.client || '',
      teamSize: project.teamSize || '',
      role: project.role || '',
      featured: project.featured || false
    });
    setSelectedFiles({ thumbnail: null, images: [] });
    setShowAddModal(true);
    setUploadProgress(0);
    setError('');
  };

  // Delete Project
  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`${API_ENDPOINT}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(projects.filter((p) => p._id !== id));
        showToast('success', "Project deleted!");
      } else {
        setError('Failed to delete project');
        showToast('error', "Failed to delete project");
      }
    } catch {
      setError('Error deleting project');
      showToast('error', 'Error deleting project');
    }
  };

  // Toggle Featured
  const toggleFeatured = async (id) => {
    try {
      const res = await fetch(`${API_ENDPOINT}/${id}/toggle-featured`, { method: 'PUT' });
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(projects.map((p) =>
          p._id === id ? { ...p, featured: !p.featured } : p
        ));
        showToast('success', "Featured status updated!");
      } else {
        setError('Failed to toggle featured status');
        showToast('error', "Failed to toggle featured status");
      }
    } catch {
      setError('Error toggling featured status');
      showToast('error', 'Error toggling featured.');
    }
  };

  // Handle file changes
  const handleFileChange = (e, type) => {
    const files = e.target.files;
    if (type === 'thumbnail') {
      setSelectedFiles((prev) => ({ ...prev, thumbnail: files[0] }));
    }
    if (type === 'images') {
      setSelectedFiles((prev) => ({ ...prev, images: Array.from(files) }));
    }
  };

  // Handle submit (add or edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'technologies') {
          formDataToSend.append(key, JSON.stringify(formData[key].split(',').map((t) => t.trim())));
        } else if (key === 'teamSize' && formData[key]) {
          formDataToSend.append(key, parseInt(formData[key]));
        } else if (key === 'featured') {
          formDataToSend.append(key, formData[key]);
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      if (selectedFiles.thumbnail) formDataToSend.append('thumbnail', selectedFiles.thumbnail);
      if (selectedFiles.images.length > 0) {
        selectedFiles.images.forEach(f => formDataToSend.append('images', f));
      }

      // For upload progress, must use XMLHttpRequest instead of fetch
      const url = editingProject
        ? `${API_ENDPOINT}/${editingProject._id}`
        : API_ENDPOINT;
      const method = editingProject ? 'PUT' : 'POST';

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, url);
        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error(xhr.responseText));
          }
        };
        xhr.onerror = function () {
          reject(new Error('Network request failed'));
        };
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded * 100) / event.total);
            setUploadProgress(percent);
          }
        };
        xhr.send(formDataToSend);
      });

      await fetchProjects();
      setShowAddModal(false);
      setEditingProject(null);
      setFormData({
        title: '',
        description: '',
        shortDescription: '',
        technologies: '',
        category: 'web-app',
        status: 'completed',
        liveUrl: '',
        githubUrl: '',
        demoUrl: '',
        client: '',
        teamSize: '',
        role: '',
        featured: false
      });
      setSelectedFiles({ thumbnail: null, images: [] });
      setUploadProgress(0);
      showToast('success', editingProject ? "Project updated!" : "Project created!"); // toast on save/update
    } catch (err) {
      try {
        const msg = JSON.parse(err.message).message;
        setError(msg || 'Error saving project');
        showToast('error', msg || 'Error saving project');
      } catch {
        setError('Error saving project');
        showToast('error', 'Error saving project');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'planned':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const getCategoryColor = (category) => {
    switch (category) {
      case 'web-app':
        return 'bg-purple-100 text-purple-800';
      case 'mobile-app':
        return 'bg-indigo-100 text-indigo-800';
      case 'design':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const completedCount = projects.filter((p) => p.status === 'completed').length;
  const featuredCount = projects.filter((p) => p.featured).length;

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Toast render */}
      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
      {error && (
        <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <span>{error}</span>
          <button
            onClick={() => setError('')}
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
          >
            <span className="text-2xl">&times;</span>
          </button>
        </div>
      )}
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects Management</h1>
          <p className="text-gray-600">Manage your portfolio projects and showcase your work</p>
        </div>
        <button
          onClick={handleAddProject}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <FaPlus className="mr-2" />
          Add Project
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FaCode className="text-blue-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FaCode className="text-green-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaCode className="text-purple-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Featured</p>
              <p className="text-2xl font-bold text-gray-900">{featuredCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FaCode className="text-orange-600 text-xl" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{projects.filter(p => p.status === 'in-progress').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Projects list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {projects.map((project) => (
          <div key={project._id} className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="relative">
              <img
                src={project.thumbnail || project.images?.[0] || 'https://via.placeholder.com/300x200'}
                alt={project.title}
                className="w-full h-48 object-cover"
                onError={e => { e.target.src = 'https://via.placeholder.com/300x200'; }}
              />
              <div className="absolute top-4 right-4 flex space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(project.category)}`}>
                  {project.category}
                </span>
              </div>
              {project.featured && (
                <div className="absolute top-4 left-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                    Featured
                  </span>
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-900">{project.title}</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => toggleFeatured(project._id)}
                    className={`px-2 py-1 text-xs font-medium rounded-full transition-colors ${
                      project.featured
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-600 hover:bg-yellow-100 hover:text-yellow-800'
                    }`}
                  >
                    {project.featured ? 'Featured' : 'Feature'}
                  </button>
                  <button
                    onClick={() => handleEditProject(project)}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project._id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
              <p className="text-gray-600 mb-4 leading-relaxed">{project.description}</p>
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(project.technologies)
                    ? project.technologies.map((tech, idx) => (
                      <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{tech}</span>
                    ))
                    : <span className="text-gray-500 text-sm">No technologies listed</span>}
                </div>
              </div>
              <div className="flex space-x-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <FaExternalLinkAlt className="mr-1" />
                    Live Demo
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    <FaCode className="mr-1" />
                    Source Code
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </h3>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="mb-4">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${uploadProgress}%` }}></div>
                </div>
                <p className="text-sm text-gray-600 mt-1">Uploading... {uploadProgress}%</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  rows={4}
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="completed">Completed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="planned">Planned</option>
                    <option value="on-hold">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="web-app">Web App</option>
                    <option value="mobile-app">Mobile App</option>
                    <option value="desktop-app">Desktop App</option>
                    <option value="design">Design</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  name="technologies"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, Node.js, MongoDB"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Live URL
                  </label>
                  <input
                    type="url"
                    name="liveUrl"
                    value={formData.liveUrl}
                    onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    placeholder="https://github.com/example/project"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail Image
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, 'thumbnail')}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {selectedFiles.thumbnail && (
                      <span className="text-sm text-green-600">✓ Selected</span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Images (Multiple)
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileChange(e, 'images')}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {selectedFiles.images.length > 0 && (
                      <span className="text-sm text-green-600">✓ {selectedFiles.images.length} selected</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="featured" className="ml-2 block text-sm text-gray-900">
                  Featured Project
                </label>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProject(null);
                    setFormData({
                      title: '',
                      description: '',
                      shortDescription: '',
                      technologies: '',
                      category: 'web-app',
                      status: 'completed',
                      liveUrl: '',
                      githubUrl: '',
                      demoUrl: '',
                      client: '',
                      teamSize: '',
                      role: '',
                      featured: false
                    });
                    setSelectedFiles({ thumbnail: null, images: [] });
                    setUploadProgress(0);
                    showToast('info', 'Cancelled');
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadProgress > 0 && uploadProgress < 100}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingProject ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Project;
