// ClientAbout.jsx
// ----------------
// A read-only version of About.jsx for public/client views.
// Fetches data from the existing API and displays it without edit controls.

import { useState, useEffect } from "react";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { motion } from "framer-motion"; 
import PropTypes from "prop-types";

// Configure your API endpoint here or via VITE_API_ENDPOINT
const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || "http://localhost:5000";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function ClientAbout({ userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch(`${API_ENDPOINT}/api/profile/public/${userId}`);
        const json = await res.json();
        if (json.success) setData(json.data);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-red-600">
        Unable to load profile.
      </div>
    );
  }

  const { personalInfo, skills, experience, education } = data;

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-4xl bg-white rounded-xl shadow-lg overflow-hidden"
      >
        {/* Header */}
        <div className="text-center p-8">
          <div className="mx-auto mb-4 h-32 w-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center overflow-hidden">
            {personalInfo.profileImage?.url ? (
              <img
                src={`${API_ENDPOINT}${personalInfo.profileImage.url}`}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-white">
                {personalInfo.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {personalInfo.name}
          </h1>
          <p className="text-blue-600 font-medium mb-4">
            {personalInfo.title}
          </p>
          <div className="flex justify-center gap-4 text-gray-600 text-xl">
            {personalInfo.social.github && (
              <a
                href={personalInfo.social.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gray-900"
              >
                <FaGithub />
              </a>
            )}
            {personalInfo.social.linkedin && (
              <a
                href={personalInfo.social.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gray-900"
              >
                <FaLinkedin />
              </a>
            )}
            {personalInfo.social.twitter && (
              <a
                href={personalInfo.social.twitter}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gray-900"
              >
                <FaTwitter />
              </a>
            )}
          </div>
        </div>

        {/* About */}
        <div className="px-8 pb-8 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800">About Me</h2>
          <p className="text-gray-600">{personalInfo.aboutMe1}</p>
          <p className="text-gray-600">{personalInfo.aboutMe2}</p>
          <p className="text-gray-600">{personalInfo.aboutMe3}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-8 pb-8">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">
              {personalInfo.experience}
            </div>
            <div className="text-gray-700">Years Experience</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">
              {personalInfo.projects}
            </div>
            <div className="text-gray-700">Projects Completed</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-3xl font-bold text-purple-600">
              {personalInfo.clients}
            </div>
            <div className="text-gray-700">Happy Clients</div>
          </div>
        </div>

        {/* Skills */}
        <div className="px-8 pb-8 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800">Skills</h2>
          {Object.entries(skills).map(([category, list]) => (
            <div key={category}>
              <h3 className="font-medium capitalize text-gray-700 mb-2">
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {list.map((skill, i) => (
                  <span
                    key={i}
                    className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Experience */}
        <div className="px-8 pb-8 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800">Experience</h2>
          {experience.map((exp, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900">{exp.title}</h3>
                  <p className="text-blue-600">{exp.company}</p>
                </div>
                <span className="text-gray-500 text-sm">{exp.period}</span>
              </div>
              <p className="text-gray-600">{exp.description}</p>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="px-8 pb-12 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800">Education</h2>
          {education.map((edu, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                  <p className="text-blue-600">{edu.institution}</p>
                </div>
                <span className="text-gray-500 text-sm">{edu.period}</span>
              </div>
              <p className="text-gray-600">{edu.description}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

ClientAbout.propTypes = {
  userId: PropTypes.string.isRequired
};
