import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { authService, permissionService } from "../services/api";
import { Shield, Key, User, ArrowLeft, AlertCircle, Mail, Users } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("volunteer"); // Default to volunteer tab
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // Redirect if already logged in as admin
    const admin = authService.getCurrentUser();
    const token = localStorage.getItem("adminToken");
    if (admin && token) {
      navigate("/admin");
      return;
    }

    // Redirect if already logged in as approved volunteer
    const volunteerToken = localStorage.getItem("volunteerToken");
    const volunteerApproved = localStorage.getItem("volunteerApproved");
    if (volunteerToken && volunteerApproved === "true") {
      navigate("/volunteer");
      return;
    }

    // Check if redirect contains query notice (e.g. session expired)
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get("expired")) {
      setNotice("Session expired. Please log in again.");
    }
  }, [location, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    if (activeTab === "admin") {
      if (!username || !password) {
        setError("Please fill out all fields.");
        setLoading(false);
        return;
      }

      try {
        await authService.login(username, password);
        navigate("/admin");
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Invalid username or password. Please try again.");
      } finally {
        setLoading(false);
      }
    } else {
      if (!email || !password) {
        setError("Please fill out all fields.");
        setLoading(false);
        return;
      }

      try {
        await permissionService.login(email, password);
        navigate("/volunteer");
      } catch (err) {
        console.error(err);
        if (err.response?.data?.status === "PENDING") {
          setNotice("Your registration request is still pending approval from an administrator.");
        } else if (err.response?.data?.status === "REJECTED") {
          setError("Your registration request was rejected by the administrator.");
        } else {
          setError(err.response?.data?.message || "Invalid email or password. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      
      {/* Back to main portal link */}
      <div className="mb-6 text-center">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Public Directory
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-md">
        
        {/* Header insignia */}
        <div className="text-center mb-6">
          <div className="bg-nss-blue inline-flex p-3 rounded-full text-white shadow-sm mb-3">
            {activeTab === "admin" ? <Shield className="h-7 w-7" /> : <Users className="h-7 w-7" />}
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">GramMap Portal</h2>
          <p className="text-xs text-gray-500 mt-1">Sign in to access GramMap survey features</p>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-gray-200 mb-6 bg-gray-50 p-1 rounded-lg">
          <button
            onClick={() => {
              setActiveTab("volunteer");
              setError("");
              setNotice("");
            }}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 text-sm font-semibold rounded-md transition-all ${
              activeTab === "volunteer"
                ? "bg-white text-nss-blue shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Volunteer Login</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("admin");
              setError("");
              setNotice("");
            }}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 text-sm font-semibold rounded-md transition-all ${
              activeTab === "admin"
                ? "bg-white text-nss-blue shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Admin Access</span>
          </button>
        </div>

        {notice && (
          <div className="bg-blue-50 text-blue-800 border border-blue-200 rounded-lg p-3 text-xs mb-5 font-semibold flex items-center space-x-1.5">
            <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs mb-5 font-medium flex items-center space-x-1.5">
            <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {activeTab === "admin" ? (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Enter admin username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                />
                <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-gray-400" />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                />
                <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-gray-400" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
              />
              <Key className="absolute left-3 top-2.5 h-4.5 w-4.5 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white font-bold py-2.5 rounded-lg text-sm transition-colors mt-2"
          >
            {loading ? "Authenticating..." : activeTab === "admin" ? "Sign In to Admin Dashboard" : "Sign In to Volunteer Portal"}
          </button>
        </form>

        {activeTab === "volunteer" && (
          <div className="mt-5 text-center text-xs">
            <span className="text-gray-500">Not registered as a volunteer yet? </span>
            <Link to="/request-permission" className="text-nss-blue hover:text-nss-blue-light font-bold transition-colors">
              Register Here
            </Link>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <p className="text-[10px] text-gray-400 leading-relaxed">
            {activeTab === "admin" 
              ? "Administrative credentials are set by the system administrator. Unauthorized access attempts are monitored."
              : "Registered volunteers require admin approval before portal services and submissions are enabled."}
          </p>
        </div>

      </div>
    </div>
  );
}
