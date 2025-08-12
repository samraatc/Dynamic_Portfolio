/*  About.jsx
    -----------
    Dependencies:
      – React 18+
      – Tailwind CSS (v3 or newer)
      – react-icons
      – framer-motion  (npm i framer-motion)
*/

import { useState, useEffect } from "react";
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaEdit,
  FaPlus,
  FaUpload,
  FaSave,
} from "react-icons/fa";
import { motion } from "framer-motion";

// API Configuration
const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || "http://localhost:4000";

const About = () => {
  /* -----------------------  TAB STATE  ----------------------- */
  const [activeTab, setActiveTab] = useState("about");
  const [editingSection, setEditingSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'saving', 'saved', 'error'

  /* --------------------  PERSONAL INFO  ---------------------- */
  const [personalInfo, setPersonalInfo] = useState({
    name: "Bishnu Ojhaiya Tharu",
    title: "Full Stack Developer & UI/UX Designer",
    location: "Bangalore",
    email: "bishnu@example.com",
    phone: "+91 91123-4567",
    experience: "2+ years",
    projects: "10+",
    clients: "30+",
    profileImage: null,
    resumeFile: null,
    social: {
      github: "https://github.com/bishnuojhaiyatharu",
      linkedin: "https://linkedin.com/in/bishnuojhaiyatharu",
      twitter: "https://twitter.com/bishnuojhaiyatharu",
    },
    aboutMe1: "I'm a passionate full-stack developer with over two years of experience crafting digital solutions that provide exceptional user experiences.",
    aboutMe2: "From concept to deployment, I handle every aspect of the development process, ensuring both technical implementation and user experience are optimized for success.",
    aboutMe3: "When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, or sharing knowledge with the developer community.",
  });

  /* -------------------------  SKILLS  ------------------------ */
  const [skills, setSkills] = useState({
    frontend: ["React", "Vue.js", "TypeScript", "Tailwind CSS"],
    backend: ["Node.js", "Python", "Express.js", "PostgreSQL"],
    design: ["Figma", "Adobe XD", "Prototyping"],
    tools: ["Git", "Docker", "AWS"],
  });

  /* ----------------------  EXPERIENCE  ----------------------- */
  const [experience, setExperience] = useState([
    {
      title: "Senior Full Stack Developer",
      company: "Tech Solutions Inc.",
      period: "2022 – Present",
      description: "Lead development of enterprise web applications using React and Node.js. Managed a team of five developers and implemented CI/CD pipelines.",
    },
  ]);

  /* ----------------------  EDUCATION  ------------------------ */
  const [education, setEducation] = useState([
    {
      degree: "Computer Science Engineering ",
      institution: "VTU",
      period: "2019 – 2023",
      description: "Specialized in Software Engineering and HCI.",
    },
  ]);

  /* ---------------------  API FUNCTIONS  ---------------------- */
  // Load data from API on component mount
  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_ENDPOINT}/api/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.personalInfo) setPersonalInfo(data.personalInfo);
        if (data.skills) setSkills(data.skills);
        if (data.experience) setExperience(data.experience);
        if (data.education) setEducation(data.education);
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
      setSaveStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const saveProfileData = async () => {
    try {
      setSaveStatus('saving');
      setLoading(true);

      // Prepare FormData for file uploads
      const formData = new FormData();
      
      // Add JSON data
      formData.append('personalInfo', JSON.stringify(personalInfo));
      formData.append('skills', JSON.stringify(skills));
      formData.append('experience', JSON.stringify(experience));
      formData.append('education', JSON.stringify(education));

      // Add files if they exist
      if (personalInfo.profileImage) {
        formData.append('profileImage', personalInfo.profileImage);
      }
      if (personalInfo.resumeFile) {
        formData.append('resumeFile', personalInfo.resumeFile);
      }

      const response = await fetch(`${API_ENDPOINT}/api/profile`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        setSaveStatus('saved');
        console.log('Profile saved successfully:', result);
        
        // Show success message and hide after 3 seconds
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        throw new Error('Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving profile data:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  /* -------------------  EVENT HANDLERS  -------------------- */
  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target;
    setPersonalInfo((p) => ({ ...p, [name]: value }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setPersonalInfo((p) => ({
      ...p,
      social: { ...p.social, [platform]: value },
    }));
  };

  const handleSkillChange = (cat, idx, value) => {
    setSkills((prev) => {
      const updated = [...prev[cat]];
      updated[idx] = value;
      return { ...prev, [cat]: updated };
    });
  };

  const addSkill = (cat) =>
    setSkills((prev) => ({ ...prev, [cat]: [...prev[cat], ""] }));

  const removeSkill = (cat, idx) =>
    setSkills((prev) => ({
      ...prev,
      [cat]: prev[cat].filter((_, i) => i !== idx),
    }));

  const handleExperienceChange = (idx, field, value) =>
    setExperience((prev) =>
      prev.map((exp, i) => (i === idx ? { ...exp, [field]: value } : exp))
    );

  const addExperience = () =>
    setExperience((prev) => [
      ...prev,
      { title: "", company: "", period: "", description: "" },
    ]);

  const removeExperience = (idx) =>
    setExperience((prev) => prev.filter((_, i) => i !== idx));

  const handleEducationChange = (idx, field, value) =>
    setEducation((prev) =>
      prev.map((edu, i) => (i === idx ? { ...edu, [field]: value } : edu))
    );

  const addEducation = () =>
    setEducation((prev) => [
      ...prev,
      { degree: "", institution: "", period: "", description: "" },
    ]);

  const removeEducation = (idx) =>
    setEducation((prev) => prev.filter((_, i) => i !== idx));

  const handleImageUpload = (file) =>
    setPersonalInfo((p) => ({ ...p, profileImage: file }));

  const handleResumeUpload = (file) =>
    setPersonalInfo((p) => ({ ...p, resumeFile: file }));

  const handleUpdateSection = async (section) => {
    setEditingSection(null);
    await saveProfileData();
  };

  /* -----------------------  ANIMATION  ----------------------- */
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const staggerChildren = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  /* --------------------  TAB CONTENT RENDER  ----------------- */
  const isEditing = (sec) => editingSection === sec;

  const renderAboutTab = () => (
    <motion.div
      variants={staggerChildren}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={fadeUp} className="relative bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold">About Me</h3>
          <div className="flex items-center gap-2">
            {saveStatus === 'saving' && (
              <div className="flex items-center text-blue-600 text-sm">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
                Saving...
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="flex items-center text-green-600 text-sm">
                <FaSave className="mr-1" /> Saved!
              </div>
            )}
            {saveStatus === 'error' && (
              <div className="flex items-center text-red-600 text-sm">
                Error saving
              </div>
            )}
            <button
              onClick={() => setEditingSection(isEditing("about") ? null : "about")}
              className="text-blue-600 hover:text-blue-900 transition-colors"
              title={isEditing("about") ? "Cancel" : "Edit"}
            >
              <FaEdit />
            </button>
          </div>
        </div>

        {isEditing("about") ? (
          <div className="space-y-4">
            {["aboutMe1", "aboutMe2", "aboutMe3"].map((f, i) => (
              <textarea
                key={f}
                name={f}
                rows={i === 2 ? 3 : 4}
                value={personalInfo[f]}
                onChange={handlePersonalInfoChange}
                className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder={`About paragraph ${i + 1}...`}
              />
            ))}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleUpdateSection("about")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                ) : (
                  <FaSave />
                )}
                Update
              </button>
              <button
                onClick={() => setEditingSection(null)}
                className="border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {[personalInfo.aboutMe1, personalInfo.aboutMe2, personalInfo.aboutMe3].map(
              (p, i) => (
                <p key={i} className="text-gray-600 leading-relaxed">
                  {p}
                </p>
              )
            )}
          </div>
        )}
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={fadeUp} className="grid gap-6 md:grid-cols-3">
        {["experience", "projects", "clients"].map((field) => {
          const gradientConfig = {
            experience: "from-blue-50 to-blue-100 text-blue-600",
            projects: "from-green-50 to-green-100 text-green-600",
            clients: "from-purple-50 to-purple-100 text-purple-600",
          };

          return (
            <motion.div
              key={field}
              variants={fadeUp}
              whileHover={{ scale: 1.02 }}
              className={`relative rounded-xl bg-gradient-to-br ${gradientConfig[field]} p-6 text-center shadow-md`}
            >
              {isEditing("about") ? (
                <input
                  name={field}
                  value={personalInfo[field]}
                  onChange={handlePersonalInfoChange}
                  className="w-full bg-transparent text-3xl font-bold focus:outline-none text-center placeholder-current"
                  placeholder={`${field}...`}
                />
              ) : (
                <div className="text-3xl font-bold">{personalInfo[field]}</div>
              )}
              <div className="capitalize text-gray-700 mt-2">
                {field === "experience"
                  ? "Years Experience"
                  : field === "projects"
                  ? "Projects Completed"
                  : "Happy Clients"}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );

  const renderSkillsTab = () => (
    <motion.div
      variants={staggerChildren}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Technical Skills</h3>
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <div className="flex items-center text-blue-600 text-sm">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
              Saving...
            </div>
          )}
          <button
            onClick={() => setEditingSection(isEditing("skills") ? null : "skills")}
            className="text-blue-600 hover:text-blue-900 transition-colors"
            title={isEditing("skills") ? "Cancel" : "Edit"}
          >
            <FaEdit />
          </button>
        </div>
      </div>

      {Object.entries(skills).map(([cat, list]) => (
        <motion.div key={cat} variants={fadeUp} className="rounded-xl bg-white p-6 shadow-lg">
          <h4 className="mb-4 text-lg font-bold capitalize text-gray-800">
            {cat} Skills
          </h4>

          <div className="flex flex-wrap gap-3">
            {list.map((skill, idx) =>
              isEditing("skills") ? (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={skill}
                    onChange={(e) => handleSkillChange(cat, idx, e.target.value)}
                    className="rounded-full border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Skill name..."
                  />
                  <button
                    onClick={() => removeSkill(cat, idx)}
                    className="text-red-500 hover:text-red-700 text-xs"
                    title="Remove skill"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <motion.span
                  key={idx}
                  whileHover={{ scale: 1.05 }}
                  className="rounded-full bg-gray-100 hover:bg-gray-200 px-4 py-2 text-sm text-gray-700 transition-colors cursor-default"
                >
                  {skill}
                </motion.span>
              )
            )}
            {isEditing("skills") && (
              <button
                onClick={() => addSkill(cat)}
                className="flex items-center justify-center rounded-full border-2 border-dashed border-gray-300 hover:border-blue-400 px-4 py-2 text-gray-500 hover:text-blue-600 transition-colors"
                title="Add Skill"
              >
                <FaPlus className="text-xs" />
              </button>
            )}
          </div>
        </motion.div>
      ))}

      {isEditing("skills") && (
        <motion.div variants={fadeUp} className="flex gap-3">
          <button
            onClick={() => handleUpdateSection("skills")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
            disabled={loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            ) : (
              <FaSave />
            )}
            Update Skills
          </button>
          <button
            onClick={() => setEditingSection(null)}
            className="border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </motion.div>
      )}
    </motion.div>
  );

  const renderExperienceTab = () => (
    <motion.div
      variants={staggerChildren}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Professional Experience</h3>
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <div className="flex items-center text-blue-600 text-sm">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
              Saving...
            </div>
          )}
          <button
            onClick={() => setEditingSection(isEditing("experience") ? null : "experience")}
            className="text-blue-600 hover:text-blue-900 transition-colors"
          >
            <FaEdit />
          </button>
        </div>
      </div>

      {experience.map((exp, idx) => (
        <motion.div key={idx} variants={fadeUp} className="rounded-xl bg-white p-6 shadow-lg">
          {isEditing("experience") ? (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  className="col-span-2 rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => handleExperienceChange(idx, "title", e.target.value)}
                />
                <input
                  className="rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Period"
                  value={exp.period}
                  onChange={(e) => handleExperienceChange(idx, "period", e.target.value)}
                />
              </div>
              <input
                className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Company"
                value={exp.company}
                onChange={(e) => handleExperienceChange(idx, "company", e.target.value)}
              />
              <textarea
                rows={4}
                className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Job Description"
                value={exp.description}
                onChange={(e) => handleExperienceChange(idx, "description", e.target.value)}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => removeExperience(idx)}
                  className="text-red-600 hover:text-red-800 px-3 py-1 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{exp.title}</h4>
                  <p className="font-medium text-blue-600">{exp.company}</p>
                </div>
                <span className="text-sm text-gray-500 mt-2 md:mt-0">{exp.period}</span>
              </div>
              <p className="text-gray-600 leading-relaxed">{exp.description}</p>
            </div>
          )}
        </motion.div>
      ))}

      {isEditing("experience") && (
        <motion.div variants={fadeUp} className="space-y-4">
          <button
            onClick={addExperience}
            className="flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-400 hover:border-blue-400 px-6 py-3 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <FaPlus /> Add Experience
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => handleUpdateSection("experience")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              ) : (
                <FaSave />
              )}
              Update Experience
            </button>
            <button
              onClick={() => setEditingSection(null)}
              className="border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  const renderEducationTab = () => (
    <motion.div
      variants={staggerChildren}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Education</h3>
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <div className="flex items-center text-blue-600 text-sm">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
              Saving...
            </div>
          )}
          <button
            onClick={() => setEditingSection(isEditing("education") ? null : "education")}
            className="text-blue-600 hover:text-blue-900 transition-colors"
          >
            <FaEdit />
          </button>
        </div>
      </div>

      {education.map((edu, idx) => (
        <motion.div key={idx} variants={fadeUp} className="rounded-xl bg-white p-6 shadow-lg">
          {isEditing("education") ? (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  className="col-span-2 rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => handleEducationChange(idx, "degree", e.target.value)}
                />
                <input
                  className="rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Period"
                  value={edu.period}
                  onChange={(e) => handleEducationChange(idx, "period", e.target.value)}
                />
              </div>
              <input
                className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Institution"
                value={edu.institution}
                onChange={(e) => handleEducationChange(idx, "institution", e.target.value)}
              />
              <textarea
                rows={3}
                className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Description"
                value={edu.description}
                onChange={(e) => handleEducationChange(idx, "description", e.target.value)}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => removeEducation(idx)}
                  className="text-red-600 hover:text-red-800 px-3 py-1 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{edu.degree}</h4>
                  <p className="font-medium text-blue-600">{edu.institution}</p>
                </div>
                <span className="text-sm text-gray-500 mt-2 md:mt-0">{edu.period}</span>
              </div>
              <p className="text-gray-600 leading-relaxed">{edu.description}</p>
            </div>
          )}
        </motion.div>
      ))}

      {isEditing("education") && (
        <motion.div variants={fadeUp} className="space-y-4">
          <button
            onClick={addEducation}
            className="flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-400 hover:border-blue-400 px-6 py-3 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <FaPlus /> Add Education
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => handleUpdateSection("education")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              ) : (
                <FaSave />
              )}
              Update Education
            </button>
            <button
              onClick={() => setEditingSection(null)}
              className="border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  /* -------------------------  MAIN JSX  --------------------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.header
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mb-16 text-center"
        >
          <h1 className="mb-6 text-4xl font-bold text-gray-900 md:text-5xl">
            About Me
          </h1>
          <p className="mx-auto max-w-3xl text-xl text-gray-600">
            Passionate developer with expertise in full-stack development & modern UI/UX design
          </p>
        </motion.header>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Sidebar */}
          <motion.aside
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="lg:col-span-1"
          >
            <div className="sticky top-8 rounded-2xl bg-white p-8 shadow-lg">
              {/* Profile Section */}
              <div className="relative mb-6 text-center">
                <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-purple-600 relative group">
                  {personalInfo.profileImage ? (
                    <img
                      src={URL.createObjectURL(personalInfo.profileImage)}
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
                  <button
                    onClick={() => setEditingSection(isEditing("personalInfo") ? null : "personalInfo")}
                    title="Edit Profile"
                    className="absolute bottom-2 right-2 rounded-full bg-white p-2 text-blue-600 shadow-lg hover:bg-gray-50 transition-colors"
                  >
                    <FaEdit className="text-sm" />
                  </button>
                </div>

                {/* Personal Info Editing */}
                {isEditing("personalInfo") ? (
                  <div className="space-y-4">
                    <input
                      name="name"
                      value={personalInfo.name}
                      onChange={handlePersonalInfoChange}
                      className="w-full rounded-lg border border-gray-300 p-3 text-center text-xl font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Full Name"
                    />
                    <input
                      name="title"
                      value={personalInfo.title}
                      onChange={handlePersonalInfoChange}
                      className="w-full rounded-lg border border-gray-300 p-2 text-center font-medium text-blue-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Job Title"
                    />

                    {/* File Upload Areas */}
                    <div className="space-y-3">
                      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-400 hover:border-blue-400 py-4 text-sm transition-colors">
                        <FaUpload className="text-gray-500" />
                        <span className="text-gray-600">
                          {personalInfo.profileImage ? "Change" : "Upload"} Profile Image
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e.target.files[0])}
                          className="hidden"
                        />
                      </label>

                      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-400 hover:border-blue-400 py-4 text-sm transition-colors">
                        <FaUpload className="text-gray-500" />
                        <span className="text-gray-600">
                          {personalInfo.resumeFile ? "Replace" : "Upload"} Resume
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleResumeUpload(e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Contact Fields */}
                    <div className="space-y-3">
                      {[
                        ["location", "Location", "📍"],
                        ["email", "Email", "📧"],
                        ["phone", "Phone", "📱"],
                      ].map(([field, label, icon]) => (
                        <div key={field} className="flex items-center gap-2">
                          <span className="text-lg">{icon}</span>
                          <input
                            name={field}
                            value={personalInfo[field]}
                            onChange={handlePersonalInfoChange}
                            placeholder={label}
                            className="flex-1 rounded-lg border border-gray-300 p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Social Links */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">Social Links</h4>
                      {Object.entries(personalInfo.social).map(([platform, link]) => (
                        <div key={platform} className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {platform === 'github' && <FaGithub />}
                            {platform === 'linkedin' && <FaLinkedin />}
                            {platform === 'twitter' && <FaTwitter />}
                            <span className="capitalize text-sm">{platform}:</span>
                          </div>
                          <input
                            value={link}
                            onChange={(e) => handleSocialLinkChange(platform, e.target.value)}
                            placeholder={`${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`}
                            className="flex-1 rounded-lg border border-gray-300 p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-4">
                      <button
                        onClick={() => handleUpdateSection("personalInfo")}
                        className="flex-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-3 font-semibold transition-colors flex items-center justify-center gap-2"
                        disabled={loading}
                      >
                        {loading ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        ) : (
                          <FaSave />
                        )}
                        Update Profile
                      </button>
                      <button
                        onClick={() => setEditingSection(null)}
                        className="px-4 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="mb-1 text-2xl font-bold text-gray-900">{personalInfo.name}</h2>
                    <p className="mb-6 font-medium text-blue-600">{personalInfo.title}</p>

                    {/* Contact Info Display */}
                    <div className="mb-8 space-y-4 text-left">
                      <div className="flex items-center gap-3 text-gray-600">
                        <span className="text-lg">📍</span>
                        <span>{personalInfo.location}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-600">
                        <span className="text-lg">📧</span>
                        <span>{personalInfo.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-600">
                        <span className="text-lg">📱</span>
                        <span>{personalInfo.phone}</span>
                      </div>
                    </div>

                    {/* Social Links Display */}
                    <div className="flex justify-center gap-4">
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        href={personalInfo.social.github}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                      >
                        <FaGithub />
                      </motion.a>
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        href={personalInfo.social.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                      >
                        <FaLinkedin />
                      </motion.a>
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        href={personalInfo.social.twitter}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                      >
                        <FaTwitter />
                      </motion.a>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.aside>

          {/* Right Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="mb-8 overflow-hidden rounded-xl bg-white shadow-lg"
            >
              <div className="flex border-b border-gray-200">
                {[
                  ["about", "About"],
                  ["skills", "Skills"],
                  ["experience", "Experience"],
                  ["education", "Education"],
                ].map(([id, label]) => (
                  <motion.button
                    key={id}
                    whileHover={{ y: -2 }}
                    onClick={() => {
                      setActiveTab(id);
                      setEditingSection(null);
                    }}
                    className={`flex-1 px-6 py-4 text-sm font-medium transition-all ${
                      activeTab === id
                        ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {label}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Tab Content */}
            <div className="min-h-[500px]">
              {loading && !saveStatus && (
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                  <span className="ml-3 text-gray-600">Loading...</span>
                </div>
              )}
              
              {!loading && activeTab === "about" && renderAboutTab()}
              {!loading && activeTab === "skills" && renderSkillsTab()}
              {!loading && activeTab === "experience" && renderExperienceTab()}
              {!loading && activeTab === "education" && renderEducationTab()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
