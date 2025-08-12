import React, { useState, useEffect } from 'react';
import { navLinks } from '../Constances/ClientSideNavbar'; // Adjust path as needed
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiFolder, FiUser, FiArrowUp } from 'react-icons/fi';
import AdminLogin from '../Admin/AdminLogin';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [showBottomNav, setShowBottomNav] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    setIsAdmin(!!token);
  }, [location]);

  useEffect(() => {
    let lastScrollY = window.pageYOffset;
    const viewportHeight = window.innerHeight;
    const scrollThreshold = viewportHeight * 2.5;

    const handleScroll = () => {
      const currentScrollY = window.pageYOffset;
      if (currentScrollY > scrollThreshold && currentScrollY > lastScrollY) {
        setShowNavbar(false);
        setShowBottomNav(true);
      } else if (currentScrollY < scrollThreshold || currentScrollY < lastScrollY) {
        setShowNavbar(true);
        setShowBottomNav(false);
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/';
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const homeLink = navLinks.find((link) => link.title.toLowerCase() === 'home');
  const projectLink = navLinks.find((link) => link.title.toLowerCase().includes('project'));
  const aboutLink = navLinks.find((link) => link.title.toLowerCase() === 'about');

  return (
    <>
      {/* Top Navbar */}
      <header
        className={`sticky top-0 z-50 transition-transform duration-300 ${
          showNavbar ? 'translate-y-0' : '-translate-y-full'
        } bg-transparent md:bg-transparent dark:bg-transparent shadow-none`}
        style={{ backdropFilter: 'blur(10px)' }}
      >
        <div className="max-w-full mx-auto px-8 py-3 flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-blue-600">
            MyPortfolio
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.title}
                to={link.path}
                className={`text-gray-700 dark:text-gray-300 hover:text-blue-600 ${
                  location.pathname === link.path ? 'font-semibold text-blue-600' : ''
                }`}
              >
                {link.title}
              </Link>
            ))}
            {!isAdmin ? (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-5 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors"
              >
                Admin Login
              </button>
            ) : (
              <button
                onClick={handleLogout}
                className="px-5 py-2 rounded bg-red-600 text-white text-sm hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-gray-600 dark:text-gray-300 text-2xl"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </div>
        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white dark:bg-gray-900 px-8 pb-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.title}
                to={link.path}
                className="block text-gray-700 dark:text-gray-300 hover:text-blue-600"
                onClick={() => setIsOpen(false)}
              >
                {link.title}
              </Link>
            ))}
            {!isAdmin ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowLoginModal(true);
                }}
                className="block text-blue-600 font-semibold"
              >
                Admin Login
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="block text-red-600 font-semibold"
              >
                Logout
              </button>
            )}
          </div>
        )}
      </header>

      {/* Bottom Navbar */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-300 dark:border-gray-700 flex justify-around py-3 px-10 z-50">
          {homeLink && (
            <Link
              to={homeLink.path}
              title="Home"
              className={`flex flex-col items-center text-gray-700 dark:text-gray-300 hover:text-blue-600 ${
                location.pathname === homeLink.path ? 'text-blue-600 font-semibold' : ''
              }`}
            >
              <FiHome size={24} />
              <span className="text-xs mt-1">Home</span>
            </Link>
          )}
          {projectLink && (
            <Link
              to={projectLink.path}
              title="Projects"
              className={`flex flex-col items-center text-gray-700 dark:text-gray-300 hover:text-blue-600 ${
                location.pathname === projectLink.path ? 'text-blue-600 font-semibold' : ''
              }`}
            >
              <FiFolder size={24} />
              <span className="text-xs mt-1">Projects</span>
            </Link>
          )}
          {aboutLink && (
            <Link
              to={aboutLink.path}
              title="About"
              className={`flex flex-col items-center text-gray-700 dark:text-gray-300 hover:text-blue-600 ${
                location.pathname === aboutLink.path ? 'text-blue-600 font-semibold' : ''
              }`}
            >
              <FiUser size={24} />
              <span className="text-xs mt-1">About</span>
            </Link>
          )}
          <button
            onClick={scrollToTop}
            title="Scroll Up"
            className="flex flex-col items-center text-gray-700 dark:text-gray-300 hover:text-blue-600 focus:outline-none"
            aria-label="Scroll to top"
          >
            <FiArrowUp size={24} />
            <span className="text-xs mt-1">Up</span>
          </button>
        </nav>
      )}

      {/* Admin Login Modal */}
      <AdminLogin
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
};

export default Navbar;
