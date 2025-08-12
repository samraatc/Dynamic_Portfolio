import React, { useState, useEffect } from "react";
import { FaPlus, FaFileAlt } from "react-icons/fa";

const Resume = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    link: "",
  });

  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState({ message: "", type: "" });

  const API_ENDPOINT =
    import.meta.env.VITE_API_ENDPOINT || "http://localhost:4000/api/resumes";

  // Load resumes from backend (optional, can be implemented later)
  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_ENDPOINT);
      if (!res.ok) throw new Error("Failed to fetch resume links");
      const data = await res.json();
      setResumes(data);
    } catch (err) {
      setNotification({
        message: "Failed to load resumes",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Notification auto-dismiss
  useEffect(() => {
    if (notification.message !== "") {
      const timer = setTimeout(
        () => setNotification({ message: "", type: "" }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Form input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ name: "", role: "", link: "" });
  };

  // Submit resume to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    const { name, role, link } = formData;
    if (!name || !role || !link) {
      setNotification({ message: "Please fill all required fields", type: "error" });
      return;
    }

    try {
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const resData = await response.json();
      if (!response.ok || resData.status !== "success") {
        throw new Error(resData.message || "Failed to submit resume");
      }

      setNotification({ message: "Submitted resume link successfully!", type: "success" });

      // Add newest resume to top
      setResumes((prev) => [formData, ...prev]);
      setShowModal(false);
      resetForm();
    } catch (err) {
      setNotification({
        message: err.message || "Failed to submit resume link",
        type: "error",
      });
    }
  };

  // Stat
  const totalResumes = resumes.length;

  return (
    <div className="p-6 relative">
      {/* Notification Toast */}
      {notification.message && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded shadow-lg text-white
            ${notification.type === "success" ? "bg-green-600" : "bg-red-600"}`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resume Link Submissions</h1>
          <p className="text-gray-600">
            Submit and view your resume links for quick reference.
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
        >
          <FaPlus className="mr-2" />
          Add Resume Link
        </button>
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-lg flex items-center">
          <div className="p-3 bg-orange-100 rounded-lg flex items-center">
            <FaFileAlt className="text-orange-600 text-xl" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Resume Links</p>
            <p className="text-2xl font-bold text-gray-900">{totalResumes}</p>
          </div>
        </div>
        {/* Other stats could go here */}
      </div>

      {/* Resume List */}
      <div className="space-y-6">
        {loading ? (
          <div>Loading resumes...</div>
        ) : (
          resumes.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-6 text-gray-400 text-center">
              No resume links submitted yet.
            </div>
          ) : (
            resumes.map((res, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg p-6 flex justify-between items-center">
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="text-lg font-bold text-gray-900">{res.name}</span>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                      {res.role}
                    </span>
                  </div>
                  <div className="text-blue-600 truncate">
                    <a href={res.link} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">
                      {res.link}
                    </a>
                  </div>
                </div>
              </div>
            ))
          )
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed z-50 inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-xl shadow-lg mx-auto">
            <h3 className="text-lg font-semibold mb-4">Submit Resume Link</h3>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Role <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="role"
                  id="role"
                  required
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-2">
                  Resume Link <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  name="link"
                  id="link"
                  required
                  placeholder="https://"
                  value={formData.link}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Resume;
