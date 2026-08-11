import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { permissionService } from "../services/api";
import { ArrowLeft, UserPlus, CheckCircle, ShieldAlert, Clock, Search } from "lucide-react";

export default function RequestPermission() {
  const navigate = useNavigate();

  // Request form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    dept: "",
    password: ""
  });

  // Query state
  const [checkEmail, setCheckEmail] = useState("");
  const [checkPhone, setCheckPhone] = useState("");

  // Status check state
  const [localStatus, setLocalStatus] = useState("NONE");
  const [localName, setLocalName] = useState("");
  const [localEmail, setLocalEmail] = useState("");
  const [localPhone, setLocalPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load request from localStorage on mount
  useEffect(() => {
    const email = localStorage.getItem("volunteerEmail");
    const phone = localStorage.getItem("volunteerPhone");
    if (email || phone) {
      handleCheckStatus(email, phone);
    }
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await permissionService.request({
        requester_name: formData.name,
        requester_phone: formData.phone,
        requester_email: formData.email,
        requester_dept: formData.dept,
        password: formData.password
      });

      // Save to localStorage to track status
      localStorage.setItem("volunteerEmail", formData.email);
      localStorage.setItem("volunteerPhone", formData.phone);
      
      setLocalStatus(res.status);
      setLocalName(formData.name);
      setLocalEmail(formData.email);
      setLocalPhone(formData.phone);

      setMessage(res.message);
      setFormData({ name: "", phone: "", email: "", dept: "", password: "" });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to submit request.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async (emailToCheck, phoneToCheck) => {
    const eVal = emailToCheck || checkEmail;
    const pVal = phoneToCheck || checkPhone;

    if (!eVal && !pVal) {
      return; // Silently exit on mount if empty
    }

    setStatusLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await permissionService.checkStatus(eVal, pVal);
      setLocalStatus(res.status);
      if (res.status !== "NOT_FOUND") {
        setLocalName(res.requester_name);
        setLocalEmail(res.requester_email);
        setLocalPhone(res.requester_phone);
        // Sync to localStorage
        localStorage.setItem("volunteerEmail", res.requester_email);
        localStorage.setItem("volunteerPhone", res.requester_phone);
      } else {
        setLocalName("");
        setLocalEmail("");
        setLocalPhone("");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to verify status.");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleResetRequest = () => {
    localStorage.removeItem("volunteerEmail");
    localStorage.removeItem("volunteerPhone");
    setLocalStatus("NONE");
    setLocalName("");
    setLocalEmail("");
    setLocalPhone("");
    setError("");
    setMessage("");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm font-semibold text-nss-blue hover:underline mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Main Request Form or Current Status View */}
        <div className="md:col-span-7">
          {localStatus === "NONE" || localStatus === "NOT_FOUND" ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-nss-blue-pale p-2.5 rounded-lg text-nss-blue">
                  <UserPlus className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">Request Permission</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Apply to become an approved survey volunteer.</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4 text-sm mb-5">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter college or personal email"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Department / College Branch
                  </label>
                  <input
                    type="text"
                    name="dept"
                    required
                    value={formData.dept}
                    onChange={handleInputChange}
                    placeholder="e.g. Computer Science, Mechanical, NSS unit, etc."
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Choose Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Create a password for your account"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white font-bold py-2.5 rounded-lg text-sm transition-colors mt-2 shadow-sm"
                >
                  {loading ? "Submitting Application..." : "Submit Permission Request"}
                </button>
              </form>

              <div className="mt-5 text-center text-xs text-gray-500">
                Already registered?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="text-nss-blue hover:underline font-bold"
                >
                  Log In Here
                </button>
              </div>
            </div>
          ) : (
            /* Current Status Panel */
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm text-center">
              {localStatus === "PENDING" && (
                <>
                  <Clock className="h-16 w-16 text-amber-500 mx-auto mb-4 animate-pulse" />
                  <h2 className="text-xl font-bold text-gray-900">Application Pending Approval</h2>
                  <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">
                    Hello, <strong>{localName}</strong>. Your request to submit survey locations has been received. Please wait for an administrator to approve it.
                  </p>
                </>
              )}

              {localStatus === "APPROVED" && (
                <>
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-gray-900 text-green-600">Application Approved!</h2>
                  <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">
                    Congratulations, <strong>{localName}</strong>! You are now authorized to register new survey locations on GramMap.
                  </p>
                  <button
                    onClick={() => navigate("/add-location")}
                    className="mt-6 bg-nss-blue hover:bg-nss-blue-light text-white font-bold px-6 py-2 rounded-lg text-sm transition-colors"
                  >
                    Go to Add Location
                  </button>
                </>
              )}

              {localStatus === "REJECTED" && (
                <>
                  <ShieldAlert className="h-16 w-16 text-nss-red mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-gray-900 text-nss-red">Application Rejected</h2>
                  <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">
                    Unfortunately, your application for volunteer coordinates privileges was rejected. Please contact the coordinator.
                  </p>
                </>
              )}

              <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <div className="text-left">
                  <p>Registered: {localEmail}</p>
                  <p>Phone: {localPhone}</p>
                </div>
                <button
                  onClick={handleResetRequest}
                  className="text-nss-red font-bold hover:underline"
                >
                  Apply with other Details
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Status Check Panel */}
        <div className="md:col-span-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center space-x-2.5 mb-4">
              <Search className="h-5 w-5 text-gray-400" />
              <h3 className="font-bold text-gray-900 text-base">Check Application Status</h3>
            </div>
            
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              If you have already submitted a permission request on another device, check its status here using your email or phone.
            </p>

            <div className="space-y-3">
              <div>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={checkEmail}
                  onChange={(e) => setCheckEmail(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-nss-blue-light focus:border-transparent transition-all"
                />
              </div>
              <div className="text-center text-xs text-gray-400 font-semibold my-1">OR</div>
              <div>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={checkPhone}
                  onChange={(e) => setCheckPhone(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-nss-blue-light focus:border-transparent transition-all"
                />
              </div>

              <button
                onClick={() => handleCheckStatus()}
                disabled={statusLoading}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 text-xs font-semibold py-2 rounded-lg transition-colors mt-2"
              >
                {statusLoading ? "Checking Status..." : "Lookup Application"}
              </button>
            </div>

            {localStatus === "NOT_FOUND" && (
              <div className="mt-4 p-3 bg-amber-50 text-amber-800 text-xs rounded-lg border border-amber-100">
                No request record was found matching those credentials.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
