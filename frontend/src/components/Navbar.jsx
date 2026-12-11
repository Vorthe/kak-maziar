import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { ensureCsrf } from '../api';

export default function Navbar({ user, setUser }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await ensureCsrf();
      await api.post('/api/logout');
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setUser(null);
      window.location.href = '/login'; // Force redirect
    }
  };

  const getAvatarUrl = (avatar) => {
    if (!avatar) return null;
    if (avatar.startsWith('http')) return avatar;
    // In production (Render), the storage is served from the same domain.
    // In local, it's on port 8000.
    const base = window.location.hostname === 'localhost' ? 'http://localhost:8000' : window.location.origin;
    return `${base}/storage/${avatar.replace(/^\/?storage\//, '')}`;
  };

  return (
    <nav className="bg-[#3E2723] text-[#F4EBD9] px-6 py-4 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo / Brand */}
        <Link to="/" className="text-xl font-bold font-['Cinzel'] tracking-wider text-[#D4AF37]">
          Kak Maziar
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-[#D4AF37] transition-colors">Home</Link>
          <Link to="/articles" className="hover:text-[#D4AF37] transition-colors">Articles</Link>
          <Link to="/test" className="hover:text-[#D4AF37] transition-colors">Placement Test</Link>
          <Link to="/shop" className="hover:text-[#D4AF37] transition-colors">Shop</Link>
          <Link to="/podcasts" className="hover:text-[#D4AF37] transition-colors">Podcasts</Link>
          <Link to="/about" className="hover:text-[#D4AF37] transition-colors">About</Link>

          {/* Auth Section */}
          {user ? (
            <div className="relative ml-4" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-[#7B241C] text-[#F4EBD9] font-bold font-['Cinzel'] focus:outline-none overflow-hidden border-2 border-[#D4AF37]"
              >
                {user.avatar ? (
                  <img 
                    src={getAvatarUrl(user.avatar)} 
                    alt="Avatar" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#FDFBF7] border border-[#E0C8A8] rounded-md shadow-lg py-2 z-50">
                  <div className="px-4 py-2 text-sm text-[#3E2723] border-b border-[#E0C8A8]">
                    <p className="font-bold">{user.name}</p>
                    <p className="text-xs truncate text-gray-500">{user.email}</p>
                  </div>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#3E2723] hover:bg-[#F4EBD9]"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/profile" 
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#3E2723] hover:bg-[#F4EBD9]"
                  >
                    My Profile
                  </Link>
                  <Link 
                    to="/favorites" 
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#3E2723] hover:bg-[#F4EBD9]"
                  >
                    Favorites
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-[#F4EBD9]"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 ml-4 border-l border-[#D4AF37] pl-4">
              <Link to="/login" className="text-[#F4EBD9] hover:text-[#D4AF37] transition-colors">
                Login
              </Link>
              <Link 
                to="/register" 
                className="bg-[#7B241C] text-[#F4EBD9] px-4 py-2 rounded-md hover:bg-[#D4AF37] hover:text-[#3E2723] transition-colors shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
