import React, { useState, useEffect } from 'react';
import Sidebar from './AdminSidebar';

import Education from './AdminComponents/education';
import Skills from './AdminComponents/skils';
import Experience from './AdminComponents/experience';
import Resume from './AdminComponents/resume';
import Message from './AdminComponents/messsage';
import Project from './AdminComponents/Project';
import About from './AdminComponents/About';

const AdminHomePage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Responsive control for sidebar visibility
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // initial check
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderComponent = () => {
    switch (activeTab) {
      case 'Education':
        return <Education />;
      case 'Skill':
        return <Skills />;
      case 'Experience':
        return <Experience />;
      case 'Project':
        return <Project />;
      case 'Resume':
        return <Resume />;
      case 'Message':
        return <Message />;
      case 'About':
        return <About />;
      default:
        return (
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Welcome to Admin Dashboard</h1>
            <p className="text-gray-600">Select an option from the sidebar to get started.</p>
          </div>
        );
    }
  };

  // Compute margin-left for main content dynamically
  // Sidebar widths:
  // Expanded: 256px (w-64)
  // Collapsed: 80px or 96px (w-20 or w-24)
  // Hidden: 0px (sidebarOpen false)

  // Use 80px (w-20) for collapsed margin for consistency (adjust as needed)
  const expandedWidth = 64 * 4; // 256px
  const collapsedWidth = 20 * 4; // 80px

  const mainMarginLeft = sidebarOpen ? (collapsed ? collapsedWidth : expandedWidth) : 0;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
      />

      {/* Overlay for mobile when sidebar is open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content area */}
      <main
        className="flex-1 p-6 overflow-y-auto h-screen transition-all duration-300 ease-in-out"
        style={{ marginLeft: mainMarginLeft }}
      >
        {/* Mobile hamburger toggle */}
        {!sidebarOpen && (
          <button
            className="fixed top-4 left-4 z-50 bg-white p-2 rounded-md shadow-md md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {renderComponent()}
      </main>
    </div>
  );
};

export default AdminHomePage;
