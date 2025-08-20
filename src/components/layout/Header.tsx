import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = () => setIsOpen(!isOpen);
  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white shadow-md py-2'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2"
          >
            <div className="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">SCH</span>
            </div>
            <span className={`text-xl font-bold ${scrolled ? 'text-primary-500' : 'text-primary-500'}`}>
              Student Connect Hub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`font-medium ${
                location.pathname === '/'
                  ? 'text-primary-500'
                  : scrolled
                  ? 'text-gray-700 hover:text-primary-500'
                  : 'text-gray-700 hover:text-primary-500'
              } transition-colors`}
            >
              Home
            </Link>
            <Link
              to="/events"
              className={`font-medium ${
                location.pathname === '/events'
                  ? 'text-primary-500'
                  : scrolled
                  ? 'text-gray-700 hover:text-primary-500'
                  : 'text-gray-700 hover:text-primary-500'
              } transition-colors`}
            >
              Events
            </Link>
            <Link
              to="/chatbot"
              className={`font-medium ${
                location.pathname === '/chatbot'
                  ? 'text-primary-500'
                  : scrolled
                  ? 'text-gray-700 hover:text-primary-500'
                  : 'text-gray-700 hover:text-primary-500'
              } transition-colors`}
            >
              FAQ Chatbot
            </Link>
            {user ? (
              <div className="relative">
                <button
                  onClick={toggleDropdown}
                  className="flex items-center gap-1 bg-primary-500 text-white px-4 py-2 rounded-full hover:bg-primary-600 transition-colors"
                >
                  <User size={16} />
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown size={16} />
                </button>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10"
                  >
                    <Link
                      to="/dashboard"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span className="flex items-center gap-2">
                        <LogOut size={16} />
                        Logout
                      </span>
                    </button>
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="font-medium px-4 py-2 rounded-md hover:bg-gray-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700 focus:outline-none"
            onClick={toggleMenu}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white shadow-lg"
        >
          <div className="container mx-auto px-4 py-3 flex flex-col">
            <Link
              to="/"
              className="py-3 font-medium border-b border-gray-100"
            >
              Home
            </Link>
            <Link
              to="/events"
              className="py-3 font-medium border-b border-gray-100"
            >
              Events
            </Link>
            <Link
              to="/chatbot"
              className="py-3 font-medium border-b border-gray-100"
            >
              FAQ Chatbot
            </Link>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="py-3 font-medium border-b border-gray-100"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="py-3 font-medium text-left flex items-center gap-2 text-red-500"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col pt-2 gap-2">
                <Link
                  to="/login"
                  className="font-medium py-2 text-center border border-gray-300 rounded-md"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-500 text-white py-2 text-center rounded-md"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </header>
  );
};

export default Header;