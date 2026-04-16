import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Fixed top navigation bar — auth-aware with user info and logout.
 */
const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthPage = location.pathname === '/' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 shadow-lg"
      id="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and brand */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 bg-white/15 rounded-lg p-2">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                EduTicket
              </h1>
              <p className="text-xs text-indigo-200 -mt-0.5 hidden sm:block">
                Internal Event Booking Portal
              </p>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated && !isAuthPage ? (
              <>
                {/* User info */}
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white leading-tight">{user?.name}</p>
                    <p className="text-xs text-indigo-200 capitalize">{user?.role}</p>
                  </div>
                </div>
                {/* Role badge (mobile) */}
                <span className={`sm:hidden badge ${user?.role === 'admin' ? 'bg-purple-500/20 text-purple-100' : 'bg-indigo-500/20 text-indigo-100'}`}>
                  {user?.role === 'admin' ? '🛡️' : '🎓'}
                </span>
                {/* Logout button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg px-3 py-1.5 transition-colors"
                  id="logout-btn"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              /* Live indicator for auth pages */
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                </span>
                <span className="text-xs text-indigo-200 hidden sm:inline">Live</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
