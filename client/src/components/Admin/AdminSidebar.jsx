import React from 'react';
import {
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineAcademicCap,
  HiOutlineDocumentText,
  HiOutlineBriefcase,
  HiOutlineLightningBolt,
  HiOutlineMail,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineChevronDoubleLeft,
  HiOutlineChevronDoubleRight,
  HiOutlineFolderOpen,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const sidebarOptions = [
  { name: 'Dashboard', icon: <HiOutlineHome /> },
  { name: 'Users', icon: <HiOutlineUserGroup /> },
  { name: 'About', icon: <HiOutlineInformationCircle /> },
  { name: 'Education', icon: <HiOutlineAcademicCap /> },
  { name: 'Resume', icon: <HiOutlineDocumentText /> },
  { name: 'Experience', icon: <HiOutlineBriefcase /> },
  { name: 'Skill', icon: <HiOutlineLightningBolt /> },
  { name: 'Project', icon: <HiOutlineFolderOpen /> },
  { name: 'Message', icon: <HiOutlineMail /> },
  { name: 'Settings', icon: <HiOutlineCog /> },
  { name: 'Logout', icon: <HiOutlineLogout /> },
];

const AdminSidebar = ({
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
  setActiveTab,
  activeTab,
}) => {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-indigo-600 to-indigo-800 text-white shadow-xl
        transform transition-transform duration-300 ease-in-out
        ${collapsed ? 'w-20 md:w-24' : 'w-64'}
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:relative
      `}
      style={{ height: '100vh' }}
    >
      {/* Header */}
      <div
        className={`flex items-center border-b border-indigo-500 px-4 py-4 ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-3">
          <img
            src="https://avatars.githubusercontent.com/u/9919?s=64&v=4"
            alt="Admin Avatar"
            className="w-10 h-10 rounded-full border-2 border-white"
          />
          {!collapsed && <span className="text-lg font-semibold tracking-wide">Admin</span>}
        </div>
        {/* Collapse toggle on desktop */}
        <button
          className="hidden md:inline-flex text-white hover:text-gray-300"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar collapse"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? (
            <HiOutlineChevronDoubleRight size={20} />
          ) : (
            <HiOutlineChevronDoubleLeft size={20} />
          )}
        </button>
        {/* Close button on mobile */}
        <button
          className="md:hidden inline-flex text-white hover:text-gray-300"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          title="Close Sidebar"
        >
          ×
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto mt-6">
        <ul className="space-y-1 px-2">
          {sidebarOptions.map((option) => (
            <li key={option.name}>
              <button
                onClick={() => {
                  setActiveTab(option.name);
                  setSidebarOpen(false); // close sidebar on mobile after selection
                }}
                className={`
                  flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200
                  ${collapsed ? 'justify-center' : ''}
                  ${
                    activeTab === option.name
                      ? 'bg-white text-indigo-700 shadow-inner'
                      : 'hover:bg-indigo-700 hover:text-white text-white'
                  }
                `}
              >
                <span className={`${collapsed ? 'w-full flex justify-center' : 'mr-3'}`}>
                  {React.cloneElement(option.icon, { size: collapsed ? 24 : 20 })}
                </span>
                {!collapsed && <span>{option.name}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
