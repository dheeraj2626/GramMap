import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { authService, permissionService } from "../services/api";
import { Menu, X, Landmark, Compass, Award, ShieldAlert, LogOut, CheckCircle } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [volunteerStatus, setVolunteerStatus] = useState("NONE");
  const [volunteerName, setVolunteerName] = useState("");
  
  const navigate = useNavigate();
  const location = useLocation();

  const checkAdmin = () => {
    const user = authService.getCurrentUser();
    setAdmin(user);
  };

  const checkVolunteer = async () => {
    const savedVolunteer = permissionService.getSavedVolunteer();
    const volunteerToken = localStorage.getItem("volunteerToken");
    
    if (volunteerToken) {
      if (savedVolunteer) {
        setVolunteerStatus(savedVolunteer.status || "APPROVED");
        setVolunteerName(savedVolunteer.name || "");
      } else {
        try {
          const res = await permissionService.getCurrentVolunteer();
          setVolunteerStatus(res.user.status);
          setVolunteerName(res.user.name);
        } catch (err) {
          console.error("Error loading volunteer details in navbar:", err);
          setVolunteerStatus("NONE");
          setVolunteerName("");
        }
      }
    } else {
      setVolunteerStatus("NONE");
      setVolunteerName("");
    }
  };

  useEffect(() => {
    checkAdmin();
    checkVolunteer();
  }, [location.pathname]); // recheck when navigating

  const handleLogout = () => {
    authService.logout();
    permissionService.logout();
    setAdmin(null);
    setVolunteerStatus("NONE");
    setVolunteerName("");
    window.location.href = "/";
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-nss-blue text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <img 
                src="/nss-logo.png" 
                alt="NSS Logo" 
                className="h-10 w-10 object-contain transition-transform group-hover:scale-110 duration-300 bg-white rounded-full p-0.5 shadow-sm"
              />
              <span className="font-extrabold text-xl tracking-wide bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                GramMap
              </span>
              <span className="hidden sm:inline bg-nss-red text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded">
                NSS Survey
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive("/") ? "bg-nss-blue-light text-white" : "text-gray-200 hover:bg-nss-blue-dark hover:text-white"
              }`}
            >
              Home
            </Link>

            <Link
              to="/volunteer"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive("/volunteer") ? "bg-nss-blue-light text-white" : "text-gray-200 hover:bg-nss-blue-dark hover:text-white"
              }`}
            >
              Browse Villages
            </Link>

            {(volunteerStatus === "APPROVED" || admin) && (
              <Link
                to="/add-location"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-1 ${
                  isActive("/add-location") ? "bg-nss-blue-light text-white" : "text-gray-200 hover:bg-nss-blue-dark hover:text-white"
                }`}
              >
                <Landmark className="h-4 w-4" />
                <span>Add Location</span>
              </Link>
            )}

            {admin && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-1 ${
                  isActive("/admin") ? "bg-nss-blue-light text-white" : "text-gray-200 hover:bg-nss-blue-dark hover:text-white"
                }`}
              >
                <ShieldAlert className="h-4 w-4 text-nss-red" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>

          {/* User Profile / Status */}
          <div className="hidden md:flex items-center space-x-4">
            {admin ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-300 bg-nss-blue-dark px-2.5 py-1 rounded border border-blue-800">
                  Admin: <strong>{admin.username}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-nss-red hover:bg-nss-red-dark text-white px-3 py-1.5 rounded-md text-sm font-semibold transition-colors flex items-center space-x-1 shadow-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : volunteerStatus === "APPROVED" ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1.5 bg-green-950/40 border border-green-500/50 px-3 py-1 rounded-full text-xs text-green-300">
                  <CheckCircle className="h-3.5 w-3.5 text-green-400" />
                  <span>Volunteer: <strong>{volunteerName}</strong></span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-nss-red hover:bg-nss-red-dark text-white px-3 py-1.5 rounded-md text-sm font-semibold transition-colors flex items-center space-x-1 shadow-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="border border-white/50 hover:border-white text-white hover:bg-white/10 px-4 py-1.5 rounded-md text-sm font-semibold transition-colors shadow-sm"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-200 hover:text-white hover:bg-nss-blue-dark focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-nss-blue-dark border-t border-blue-900 px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-nss-blue"
          >
            Home
          </Link>

          <Link
            to="/volunteer"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-nss-blue"
          >
            Browse Villages
          </Link>

          {(volunteerStatus === "APPROVED" || admin) && (
            <Link
              to="/add-location"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-nss-blue"
            >
              Add Location
            </Link>
          )}

          {admin && (
            <Link
              to="/admin"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-nss-blue"
            >
              Admin Dashboard
            </Link>
          )}

          <div className="pt-4 pb-2 border-t border-blue-900">
            {admin ? (
              <div className="flex items-center justify-between px-3">
                <span className="text-base font-medium text-gray-300">Admin: {admin.username}</span>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="bg-nss-red hover:bg-nss-red-dark text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center space-x-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : volunteerStatus === "APPROVED" ? (
              <div className="flex items-center justify-between px-3">
                <span className="text-base font-medium text-green-300">Volunteer: {volunteerName}</span>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="bg-nss-red hover:bg-nss-red-dark text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center space-x-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block text-center w-full border border-white/50 hover:border-white text-white hover:bg-white/10 px-4 py-2 rounded-md text-sm font-semibold transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
