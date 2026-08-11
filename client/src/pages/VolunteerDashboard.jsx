import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { villageService, permissionService, authService } from "../services/api";
import { 
  Search, Landmark, MapPin, PlusCircle, ShieldAlert, 
  CheckCircle, Clock, AlertTriangle, UserCheck, Compass, XCircle, Trash2, Users
} from "lucide-react";

export default function VolunteerDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [villages, setVillages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Volunteer permission tracking
  const [volunteerStatus, setVolunteerStatus] = useState("NONE");
  const [volunteerPhone, setVolunteerPhone] = useState("");
  const [volunteerName, setVolunteerName] = useState("");
  const [volunteerDept, setVolunteerDept] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  // Forms state
  const [permissionModal, setPermissionModal] = useState(false);
  const [villageModal, setVillageModal] = useState(false);
  
  // Permission Request Form Fields
  const [permForm, setPermForm] = useState({
    name: "",
    dept: "",
    phone: ""
  });

  // Village Creation Form Fields
  const [villageForm, setVillageForm] = useState({
    village_name: "",
    district: "",
    state: "",
    description: ""
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // View switcher
  const [activeViewTab, setActiveViewTab] = useState("villages"); // "villages" or "volunteers"

  // Volunteer Search States
  const [volunteerSearchQuery, setVolunteerSearchQuery] = useState("");
  const [volunteersList, setVolunteersList] = useState([]);
  const [volunteerSearchLoading, setVolunteerSearchLoading] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null); // { volunteer, locations }
  const [selectedVolunteerLoading, setSelectedVolunteerLoading] = useState(false);

  const checkVolunteerStatus = async () => {
    const token = localStorage.getItem("volunteerToken");
    const savedUser = permissionService.getSavedVolunteer();
    
    if (token) {
      if (savedUser) {
        setVolunteerStatus(savedUser.status || "APPROVED");
        setVolunteerName(savedUser.name || "");
        setVolunteerDept(savedUser.dept || "");
        setVolunteerPhone(savedUser.phone || "");
      } else {
        try {
          const res = await permissionService.getCurrentVolunteer();
          setVolunteerStatus(res.user.status);
          setVolunteerName(res.user.name);
          setVolunteerDept(res.user.dept);
          setVolunteerPhone(res.user.phone);
        } catch (err) {
          console.error("Error checking status:", err);
          setVolunteerStatus("NONE");
        }
      }
    } else {
      setVolunteerStatus("NONE");
      setVolunteerName("");
      setVolunteerDept("");
      setVolunteerPhone("");
    }
  };

  const fetchVillages = async () => {
    setLoading(true);
    try {
      const data = await villageService.getAll();
      setVillages(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load villages database.");
    } finally {
      setLoading(false);
    }
  };

  const checkAdminStatus = () => {
    const admin = authService.getCurrentUser();
    const token = localStorage.getItem("adminToken");
    if (admin && token) {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    fetchVillages();
    checkVolunteerStatus();
    checkAdminStatus();
  }, [location.pathname]);

  const handleOpenAddVillage = () => {
    setFormError("");
    setFormSuccess("");
    if (volunteerStatus === "APPROVED" || isAdmin) {
      setVillageForm({ village_name: "", district: "", state: "", description: "" });
      setVillageModal(true);
    } else {
      navigate("/request-permission");
    }
  };

  // Submit Village Creation
  const handleVillageSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setFormLoading(true);

    try {
      await villageService.create({
        ...villageForm,
        phone: volunteerPhone
      });

      setFormSuccess(`Village "${villageForm.village_name}" created and published successfully.`);
      setVillageForm({ village_name: "", district: "", state: "", description: "" });
      await fetchVillages();
      
      setTimeout(() => {
        setVillageModal(false);
      }, 2000);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to register village.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleResetVerification = () => {
    permissionService.logout();
    authService.logout();
    setVolunteerPhone("");
    setVolunteerStatus("NONE");
    setVolunteerName("");
    setVolunteerDept("");
    setIsAdmin(false);
    window.location.reload();
  };

  // Volunteer Search Methods
  const handleVolunteerSearch = async (e) => {
    if (e) e.preventDefault();
    if (!volunteerSearchQuery.trim()) return;

    setVolunteerSearchLoading(true);
    setSelectedVolunteer(null);
    try {
      const data = await permissionService.searchVolunteers(volunteerSearchQuery);
      setVolunteersList(data);
    } catch (err) {
      console.error("Error searching volunteers:", err);
    } finally {
      setVolunteerSearchLoading(false);
    }
  };

  const handleSelectVolunteer = async (id) => {
    setSelectedVolunteerLoading(true);
    try {
      const data = await permissionService.getVolunteerProfileWithLocations(id);
      setSelectedVolunteer(data);
    } catch (err) {
      console.error("Error loading volunteer details:", err);
    } finally {
      setSelectedVolunteerLoading(false);
    }
  };

  // Client-side search filtering
  const filteredVillages = villages.filter((v) => {
    const matchesSearch = 
      v.village_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.district && v.district.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (v.state && v.state.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-nss-blue-dark to-nss-blue text-white rounded-2xl p-6 sm:p-10 mb-8 shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-6 border border-blue-900">
        <div className="flex-1">
          <span className="bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block mb-3">
            Volunteer Survey Directory
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Discover and Document Village Data</h1>
          <p className="text-sm text-gray-300 mt-2 max-w-xl leading-relaxed">
            Welcome to the NSS controlled survey map registry. Browse villages, view approved GIS coordinate records, and apply for permissions to submit village data.
          </p>
        </div>

        {/* Verification Status widget */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 min-w-[250px] backdrop-blur-sm text-xs">
          <h4 className="font-bold border-b border-white/5 pb-2 mb-2 uppercase tracking-widest text-sky-400">
            Authorization Status
          </h4>
          
          {isAdmin && (
            <div className="space-y-1">
              <p className="flex items-center text-green-400 font-bold">
                <UserCheck className="h-3.5 w-3.5 mr-1" />
                <span>Administrator Session</span>
              </p>
              <p className="text-white font-semibold">Logged in as Admin</p>
              <button 
                onClick={handleResetVerification}
                className="text-nss-red font-bold hover:underline block pt-1 text-[10px]"
              >
                Logout Session
              </button>
            </div>
          )}

          {!isAdmin && volunteerStatus === "NONE" && (
            <div className="space-y-2">
              <p className="text-gray-300">You are in read-only guest mode.</p>
              <button
                onClick={() => navigate("/login")}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold w-full py-1.5 rounded transition-colors text-center"
              >
                Log In / Register
              </button>
            </div>
          )}

          {!isAdmin && volunteerStatus === "PENDING" && (
            <div className="space-y-1">
              <p className="flex items-center text-amber-300">
                <Clock className="h-3.5 w-3.5 mr-1" />
                <span>Application Pending...</span>
              </p>
              <p className="text-gray-300 text-[10px] truncate">Email: {localStorage.getItem("volunteerEmail")}</p>
              <button 
                onClick={handleResetVerification}
                className="text-nss-red font-bold hover:underline block pt-1 text-[10px]"
              >
                Clear Status / Re-apply
              </button>
            </div>
          )}

          {!isAdmin && volunteerStatus === "APPROVED" && (
            <div className="space-y-1">
              <p className="flex items-center text-green-400 font-bold">
                <UserCheck className="h-3.5 w-3.5 mr-1" />
                <span>Authorized Volunteer</span>
              </p>
              <p className="text-white font-semibold truncate">{volunteerName}</p>
              <p className="text-gray-300 text-[10px] truncate">Dept: {volunteerDept}</p>
              <button 
                onClick={handleResetVerification}
                className="text-nss-red font-bold hover:underline block pt-1 text-[10px]"
              >
                Logout Volunteer
              </button>
            </div>
          )}

          {!isAdmin && volunteerStatus === "REJECTED" && (
            <div className="space-y-1">
              <p className="flex items-center text-nss-red font-bold">
                <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                <span>Request Rejected</span>
              </p>
              <p className="text-gray-300 text-[10px] truncate">Email: {localStorage.getItem("volunteerEmail")}</p>
              <button 
                onClick={handleResetVerification}
                className="text-sky-400 font-bold hover:underline block pt-1 text-[10px]"
              >
                Clear & Register Again
              </button>
            </div>
          )}
        </div>
      </div>

      {/* View Switcher Tabs (Only visible to authenticated volunteers or admins) */}
      {(volunteerStatus === "APPROVED" || isAdmin) && (
        <div className="flex border-b border-gray-200 mb-8 bg-white p-1 rounded-xl shadow-sm max-w-md">
          <button
            onClick={() => setActiveViewTab("villages")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeViewTab === "villages"
                ? "bg-nss-blue text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Landmark className="h-4.5 w-4.5" />
            <span>Villages Directory</span>
          </button>
          <button
            onClick={() => setActiveViewTab("volunteers")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeViewTab === "volunteers"
                ? "bg-nss-blue text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Users className="h-4.5 w-4.5" />
            <span>Search Volunteers</span>
          </button>
        </div>
      )}

      {activeViewTab === "volunteers" && (volunteerStatus === "APPROVED" || isAdmin) ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Search & Results List */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Search NSS Volunteers</h3>
              <p className="text-xs text-gray-500 mb-4">Search registered volunteers by name to view their structural coordinates and saved mapping registries.</p>
              
              <form onSubmit={handleVolunteerSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    required
                    placeholder="Enter volunteer name (e.g. Raju)..."
                    value={volunteerSearchQuery}
                    onChange={(e) => setVolunteerSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
                <button
                  type="submit"
                  disabled={volunteerSearchLoading}
                  className="bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors"
                >
                  {volunteerSearchLoading ? "Searching..." : "Search"}
                </button>
              </form>
            </div>

            {/* Results List */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h4 className="font-bold text-gray-900 text-sm mb-4 border-b border-gray-100 pb-2">Results Directory</h4>
              
              {volunteersList.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-400">
                  No volunteers found or searched yet.
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {volunteersList.map((vol) => (
                    <div
                      key={vol.id}
                      onClick={() => handleSelectVolunteer(vol.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                        selectedVolunteer?.volunteer?.id === vol.id
                          ? "bg-blue-50/50 border-nss-blue-light"
                          : "border-gray-200 hover:border-nss-blue-light bg-gray-50/30"
                      }`}
                    >
                      <div>
                        <h5 className="font-extrabold text-sm text-gray-900 group-hover:text-nss-blue transition-colors">{vol.requester_name}</h5>
                        <p className="text-[10px] text-gray-500 mt-0.5">Dept: {vol.requester_dept}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2.5 py-0.5 rounded-full border border-green-200">
                          Active Member
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Selected Volunteer Details & Locations */}
          <div className="lg:col-span-7">
            {selectedVolunteerLoading ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 shadow-sm flex flex-col items-center justify-center h-full min-h-[300px]">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-nss-blue"></div>
                <p className="text-gray-500 text-xs mt-3">Loading volunteer coordinates profile...</p>
              </div>
            ) : selectedVolunteer ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
                
                {/* Volunteer Profile Header */}
                <div className="border-b border-gray-100 pb-5">
                  <div className="flex items-center space-x-3 mb-2.5">
                    <div className="bg-green-100 p-2 rounded-xl text-green-600">
                      <UserCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900">{selectedVolunteer.volunteer.requester_name}</h3>
                      <p className="text-xs text-gray-500">Department: {selectedVolunteer.volunteer.requester_dept}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">Email Contact: {selectedVolunteer.volunteer.requester_email}</p>
                </div>

                {/* Locations list */}
                <div>
                  <h4 className="font-bold text-gray-900 text-sm mb-4">Saved Locations Registry ({selectedVolunteer.locations.length})</h4>
                  
                  {selectedVolunteer.locations.length === 0 ? (
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center text-xs text-gray-400">
                      This volunteer has not saved any approved coordinate markers yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedVolunteer.locations.map((loc) => (
                        <div
                          key={loc.id}
                          className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-sm hover:border-nss-blue-light transition-all flex flex-col justify-between"
                        >
                          <div className="p-4">
                            <span className="bg-nss-blue/10 text-nss-blue text-[9px] font-bold px-2 py-0.5 rounded mb-2 inline-block">
                              {loc.category}
                            </span>
                            <h5 className="font-extrabold text-gray-900 text-sm mb-1 line-clamp-1">{loc.location_name}</h5>
                            <p className="text-[10px] text-gray-400 mb-2 font-medium">Village: {loc.village_name}</p>
                            <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">{loc.description || "No description provided."}</p>
                          </div>
                          
                          <div className="bg-gray-50/50 px-4 py-2 border-t border-gray-100 flex items-center justify-between text-[10px] font-semibold">
                            <span className="text-gray-400">GPS Captured</span>
                            <div className="flex space-x-2">
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-nss-red hover:underline"
                              >
                                Navigate
                              </a>
                              <span className="text-gray-300">|</span>
                              <Link to={`/location/${loc.id}`} className="text-nss-blue hover:underline">
                                Details
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 shadow-sm flex flex-col items-center justify-center text-gray-400 text-center h-full min-h-[300px]">
                <Users className="h-10 w-10 text-gray-300 mb-2" />
                <span className="text-xs font-medium">Select a volunteer from the results directory to view their details and coordinates.</span>
              </div>
            )}
          </div>

        </div>
      ) : (
        <>
          {/* Directory Filters & Actions */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">Surveyed Villages Directory</h2>
              <p className="text-xs text-gray-500 mt-1">Select a village card to add location markers or view points of interest.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* Search bar */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Search villages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              </div>

              <button
                onClick={handleOpenAddVillage}
                className="bg-nss-blue hover:bg-nss-blue-light text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                <span>Add New Village</span>
              </button>
            </div>
          </div>

          {/* Loading states */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
              <p className="text-gray-500 text-sm mt-4">Loading villages directory...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-6 text-center shadow-sm">
              <p className="font-semibold">{error}</p>
            </div>
          ) : filteredVillages.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
              <Landmark className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 text-lg">No villages found</h3>
              <p className="text-gray-500 text-xs max-w-sm mx-auto mt-2">
                No village records match &quot;{searchQuery}&quot;. If you have coordinates permissions, click &quot;Add New Village&quot; to register a site.
              </p>
            </div>
          ) : (
            /* Village Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVillages.map((village) => (
                <div
                  key={village.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-nss-blue-light flex flex-col justify-between group"
                >
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => navigate(`/village/${village.id}`)}
                  >
                    <div className="flex items-center justify-between mb-3 text-xs">
                      <span className="bg-nss-blue-pale text-nss-blue font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                        {village.state || "NSS Site"}
                      </span>
                      <span className="text-gray-400 font-semibold">ID: #{village.id}</span>
                    </div>
                    <h3 className="font-extrabold text-gray-900 text-lg group-hover:text-nss-blue transition-colors">
                      {village.village_name}
                    </h3>
                    <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                      District: {village.district || "Unspecified"}
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                      {village.description || "No description provided."}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-500 font-medium">
                      Approved Locations: <strong className="text-gray-800">{village.totalLocations || 0}</strong>
                    </span>
                    <div className="flex items-center space-x-3">
                      {isAdmin && (
                        <button
                          type="button"
                          className="text-nss-red hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete Village"
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (window.confirm(`Are you sure you want to delete village "${village.village_name}"? All associated locations will also be deleted.`)) {
                              try {
                                await villageService.delete(village.id);
                                fetchVillages();
                              } catch (err) {
                                console.error(err);
                                alert("Failed to delete village.");
                              }
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-nss-red" />
                        </button>
                      )}
                      <Link
                        to={`/village/${village.id}`}
                        className="text-xs text-nss-blue font-bold group-hover:underline"
                      >
                        Open Village &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}



      {/* ======================================================== */}
      {/* MODAL 2: VILLAGE CREATION FORM */}
      {/* ======================================================== */}
      {villageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-lg flex items-center">
                <PlusCircle className="h-5 w-5 text-emerald-500 mr-2" />
                <span>Add Survey Village</span>
              </h3>
              <button onClick={() => setVillageModal(false)} className="text-gray-400 hover:text-gray-700">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleVillageSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-xs">
                  {formSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Village Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rampur, Sunderpur"
                  value={villageForm.village_name}
                  onChange={(e) => setVillageForm({ ...villageForm, village_name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="District name"
                    value={villageForm.district}
                    onChange={(e) => setVillageForm({ ...villageForm, district: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="State name"
                    value={villageForm.state}
                    onChange={(e) => setVillageForm({ ...villageForm, state: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  placeholder="Brief description of the village, population, or survey goals..."
                  value={villageForm.description}
                  onChange={(e) => setVillageForm({ ...villageForm, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 text-xs">
                <button
                  type="button"
                  onClick={() => setVillageModal(false)}
                  className="px-4 py-2 font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-400 text-white font-bold px-4 py-2 rounded-lg"
                >
                  {formLoading ? "Creating..." : "Save Village"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
