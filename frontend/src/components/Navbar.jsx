import { Link, useNavigate } from 'react-router-dom';
import api, { ensureCsrf } from '../api';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await ensureCsrf();
      await api.post('/api/logout');
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setUser(null);
      navigate('/login');
      window.location.href = '/login';
    }
  };

  return (
    <nav className="bg-[#3E2723] text-[#F4EBD9] p-4 shadow-md font-['Cinzel']">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-[#D4AF37] tracking-widest">
          kak-maziar
        </Link>

        {/* Navigation Links */}
        <div className="flex gap-5 items-center text-sm">
          <Link to="/" className="hover:text-[#D4AF37] transition-colors">Home</Link>
          <Link to="/articles" className="hover:text-[#D4AF37] transition-colors">Articles</Link>
          <Link to="/about" className="hover:text-[#D4AF37] transition-colors">About</Link>
          <Link to="/podcasts" className="hover:text-[#D4AF37] transition-colors">Podcasts</Link>
          <Link to="/favorites" className="hover:text-[#D4AF37] transition-colors">Favorites</Link>
          <Link to="/shop" className="hover:text-[#D4AF37] transition-colors">Shop</Link>
          <Link to="/test" className="hover:text-[#D4AF37] transition-colors">Placement Test</Link>
          <Link to="/dashboard" className="hover:text-[#D4AF37] transition-colors">Dashboard</Link>

          {/* Auth Section */}
          {user ? (
            <div className="flex items-center gap-4 ml-4 border-l border-[#D4AF37] pl-4">
              <span className="text-[#F4EBD9] text-xs">Hello, {user.name}</span>
              <button 
                onClick={handleLogout} 
                className="bg-[#7B241C] text-[#F4EBD9] px-4 py-2 rounded-md hover:bg-[#D4AF37] hover:text-[#3E2723] transition-colors shadow-sm"
              >
                Logout
              </button>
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