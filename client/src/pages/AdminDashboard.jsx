import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  authService, villageService, locationService, permissionService 
} from "../services/api";
import { 
  ShieldAlert, Landmark, MapPin, Award, CheckCircle, 
  XCircle, Clock, Trash2, Edit3, Plus, BarChart2, 
  Map, Eye, Save, X, Info 
} from "lucide-react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  
  // Dashboard statistics state
  const [stats, setStats] = useState(null);
  
  // Entities lists state
  const [villages, setVillages] = useState([]);
  const [locations, setLocations] = useState([]);
  const [permissions, setPermissions] = useState([]);

  // Loading and Error states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Village Form States
  const [villageModal, setVillageModal] = useState(false);
  const [editingVillage, setEditingVillage] = useState(null);
  const [villageForm, setVillageForm] = useState({
    village_name: "",
    district: "",
    state: "",
    description: ""
  });

  // Location Form States
  const [locationModal, setLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [locationForm, setLocationForm] = useState({
    location_name: "",
    category: "",
    description: "",
    latitude: "",
    longitude: ""
  });

  const CATEGORIES = [
    "Temple", "Pond", "Lake", "School", "Hospital", "Anganwadi", 
    "Borewell", "Water Tank", "Panchayat Office", "Community Hall", 
    "Survey Point", "Other"
  ];

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const statsData = await authService.getStats();
      setStats(statsData);

      const villageData = await villageService.getAll();
      setVillages(villageData);

      const locationData = await locationService.getAllAdmin();
      setLocations(locationData);

      const permissionData = await permissionService.getAllAdmin();
      setPermissions(permissionData);

      setError("");
    } catch (err) {
      console.error("Dashboard load error:", err);
      setError("Failed to fetch dashboard records. Verify server connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setError("");
    setSuccessMsg("");
  };

  // ==========================================
  // VILLAGE CRUD ACTIONS
  // ==========================================
  const handleOpenVillageAdd = () => {
    setEditingVillage(null);
    setVillageForm({ village_name: "", district: "", state: "", description: "" });
    setVillageModal(true);
  };

  const handleOpenVillageEdit = (village) => {
    setEditingVillage(village);
    setVillageForm({
      village_name: village.village_name,
      district: village.district || "",
      state: village.state || "",
      description: village.description || ""
    });
    setVillageModal(true);
  };

  const handleVillageSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      if (editingVillage) {
        await villageService.update(editingVillage.id, villageForm);
        setSuccessMsg(`Village "${villageForm.village_name}" updated successfully.`);
      } else {
        await villageService.create(villageForm);
        setSuccessMsg(`Village "${villageForm.village_name}" registered successfully.`);
      }
      setVillageModal(false);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to submit village details.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleVillageDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete village "${name}"? All associated locations will also be deleted.`)) {
      return;
    }
    setActionLoading(true);
    try {
      await villageService.delete(id);
      setSuccessMsg(`Village "${name}" deleted successfully.`);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError("Failed to delete village.");
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // LOCATION ACTIONS & EDITING
  // ==========================================
  const handleOpenLocationEdit = (loc) => {
    setEditingLocation(loc);
    setLocationForm({
      location_name: loc.location_name,
      category: loc.category,
      description: loc.description || "",
      latitude: loc.latitude,
      longitude: loc.longitude
    });
    setLocationModal(true);
  };

  const handleLocationSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      await locationService.update(editingLocation.id, {
        location_name: locationForm.location_name,
        category: locationForm.category,
        description: locationForm.description,
        latitude: parseFloat(locationForm.latitude),
        longitude: parseFloat(locationForm.longitude)
      });
      setSuccessMsg(`Location "${locationForm.location_name}" updated successfully.`);
      setLocationModal(false);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError("Failed to update location.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLocationStatus = async (id, action, name) => {
    setActionLoading(true);
    try {
      await locationService.updateStatus(id, action);
      setSuccessMsg(`Location "${name}" was successfully ${action === "approve" ? "approved" : "rejected"}.`);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError("Failed to process location status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLocationDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete location "${name}"?`)) {
      return;
    }
    setActionLoading(true);
    try {
      await locationService.delete(id);
      setSuccessMsg(`Location "${name}" was successfully deleted.`);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError("Failed to delete location.");
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // VOLUNTEER PERMISSION ACTIONS
  // ==========================================
  const handlePermissionStatus = async (id, status, name) => {
    setActionLoading(true);
    try {
      await permissionService.updateStatus(id, status);
      setSuccessMsg(`Volunteer request for "${name}" was ${status.toLowerCase()} successfully.`);
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError("Failed to process permission status.");
    } finally {
      setActionLoading(false);
    }
  };

  // Chart data configs
  const getCategoryChartData = () => {
    if (!stats || !stats.categoryStats || stats.categoryStats.length === 0) {
      return null;
    }

    const labels = stats.categoryStats.map(s => s.category);
    const data = stats.categoryStats.map(s => s.count);

    return {
      labels,
      datasets: [
        {
          label: "Locations count",
          data,
          backgroundColor: [
            "#0F2C59", "#D62246", "#3b82f6", "#10b981", "#f59e0b",
            "#8b5cf6", "#ec4899", "#6b7280", "#06b6d4", "#a855f7",
            "#14b8a6", "#f43f5e"
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const getApprovalChartData = () => {
    if (!stats) return null;
    return {
      labels: ["Approved", "Pending", "Rejected"],
      datasets: [
        {
          data: [stats.approvedLocations, stats.pendingLocations, stats.rejectedLocations],
          backgroundColor: ["#10b981", "#f59e0b", "#ef4444"],
          hoverBackgroundColor: ["#059669", "#d97706", "#dc2626"],
        }
      ]
    };
  };

  const categoryChart = getCategoryChartData();
  const approvalChart = getApprovalChartData();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
        <p className="text-gray-500 text-sm mt-4">Loading Admin Dashboard panel...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-5 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
            <ShieldAlert className="h-8 w-8 mr-2 text-nss-red" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage villages, review pending coordinates and volunteer permissions.</p>
        </div>
      </div>

      {/* Message banners */}
      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-xl p-4 text-sm font-semibold mb-6">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 text-sm font-semibold mb-6">
          {error}
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto whitespace-nowrap bg-white rounded-xl p-1.5 shadow-sm border">
        <button
          onClick={() => handleTabChange("overview")}
          className={`flex items-center space-x-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
            activeTab === "overview" ? "bg-nss-blue text-white" : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <BarChart2 className="h-4.5 w-4.5" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => handleTabChange("villages")}
          className={`flex items-center space-x-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
            activeTab === "villages" ? "bg-nss-blue text-white" : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Landmark className="h-4.5 w-4.5" />
          <span>Villages ({villages.length})</span>
        </button>

        <button
          onClick={() => handleTabChange("locations")}
          className={`flex items-center space-x-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
            activeTab === "locations" ? "bg-nss-blue text-white" : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <MapPin className="h-4.5 w-4.5" />
          <span>Location Submissions ({locations.length})</span>
        </button>

        <button
          onClick={() => handleTabChange("permissions")}
          className={`flex items-center space-x-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
            activeTab === "permissions" ? "bg-nss-blue text-white" : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Award className="h-4.5 w-4.5" />
          <span>Volunteer Permissions ({permissions.length})</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* OVERVIEW TAB */}
      {/* ======================================================== */}
      {activeTab === "overview" && stats && (
        <div className="space-y-8">
          {/* Dashboard Metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
              <Landmark className="h-8 w-8 text-nss-blue mx-auto mb-2" />
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Total Villages</span>
              <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.totalVillages}</p>
            </div>
            
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
              <MapPin className="h-8 w-8 text-indigo-500 mx-auto mb-2" />
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Total Submissions</span>
              <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.totalLocations}</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Approved</span>
              <p className="text-2xl font-extrabold text-green-600 mt-1">{stats.approvedLocations}</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
              <Clock className="h-8 w-8 text-amber-500 mx-auto mb-2" />
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Pending Review</span>
              <p className="text-2xl font-extrabold text-amber-500 mt-1">{stats.pendingLocations}</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
              <Award className="h-8 w-8 text-rose-500 mx-auto mb-2" />
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Pending Requests</span>
              <p className="text-2xl font-extrabold text-rose-500 mt-1">{stats.pendingPermissions}</p>
            </div>
          </div>

          {/* Charts visualizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
              <h3 className="text-base font-bold text-gray-900 mb-6 w-full text-left">Location Status Summary</h3>
              <div className="h-64 w-64">
                {approvalChart ? (
                  <Doughnut 
                    data={approvalChart} 
                    options={{ responsive: true, maintainAspectRatio: false }} 
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">No chart data.</div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
              <h3 className="text-base font-bold text-gray-900 mb-6 w-full text-left">Approved Location Categories</h3>
              <div className="h-64 w-full">
                {categoryChart ? (
                  <Bar
                    data={categoryChart}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">No approved categories.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VILLAGES TAB */}
      {/* ======================================================== */}
      {activeTab === "villages" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Village Registries</h2>
            <button
              onClick={handleOpenVillageAdd}
              className="bg-nss-blue hover:bg-nss-blue-light text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
            >
              <Plus className="h-4 w-4" />
              <span>Add Village</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Village Name</th>
                  <th className="px-6 py-3">District</th>
                  <th className="px-6 py-3">State</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {villages.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-xs text-gray-400">
                      No villages defined in database.
                    </td>
                  </tr>
                ) : (
                  villages.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-gray-500">#{v.id}</td>
                      <td className="px-6 py-4 font-bold text-gray-900">{v.village_name}</td>
                      <td className="px-6 py-4">{v.district || "-"}</td>
                      <td className="px-6 py-4">
                        <span className="bg-nss-blue-pale text-nss-blue text-[10px] font-bold px-2 py-0.5 rounded">
                          {v.state || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-xs text-gray-500">
                        {v.description || "No description."}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                        <Link
                          to={`/village/${v.id}`}
                          className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleOpenVillageEdit(v)}
                          className="inline-flex p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleVillageDelete(v.id, v.village_name)}
                          className="inline-flex p-1.5 text-nss-red hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* LOCATIONS TAB */}
      {/* ======================================================== */}
      {activeTab === "locations" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Survey Location Registrations</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Submission</th>
                  <th className="px-6 py-3">Village</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Coordinates</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {locations.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-xs text-gray-400">
                      No coordinates submitted yet.
                    </td>
                  </tr>
                ) : (
                  locations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          {loc.image_url ? (
                            <img 
                              src={loc.image_url} 
                              alt="" 
                              className="h-10 w-10 object-cover rounded border border-gray-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-10 bg-gray-100 flex items-center justify-center rounded border border-gray-200 text-gray-400 flex-shrink-0">
                              <Landmark className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-gray-900 block">{loc.location_name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5">
                              Submitted: {new Date(loc.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{loc.village_name || `ID: #${loc.village_id}`}</td>
                      <td className="px-6 py-4">
                        <span className="bg-gray-100 text-gray-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                          {loc.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono">
                        {parseFloat(loc.latitude).toFixed(5)}, {parseFloat(loc.longitude).toFixed(5)}
                      </td>
                      <td className="px-6 py-4">
                        {loc.approved === 1 && (
                          <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center">
                            <span className="h-1.5 w-1.5 bg-green-500 rounded-full mr-1"></span>
                            Approved
                          </span>
                        )}
                        {loc.approved === 0 && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center">
                            <span className="h-1.5 w-1.5 bg-amber-500 rounded-full mr-1 animate-ping"></span>
                            Pending
                          </span>
                        )}
                        {loc.approved === 2 && (
                          <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center">
                            <span className="h-1.5 w-1.5 bg-red-500 rounded-full mr-1"></span>
                            Rejected
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                        {loc.approved === 0 && (
                          <>
                            <button
                              onClick={() => handleLocationStatus(loc.id, "approve", loc.location_name)}
                              className="bg-green-100 hover:bg-green-200 text-green-800 text-xs font-bold px-2 py-1 rounded"
                              title="Approve"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleLocationStatus(loc.id, "reject", loc.location_name)}
                              className="bg-red-100 hover:bg-red-200 text-red-800 text-xs font-bold px-2 py-1 rounded"
                              title="Reject"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {loc.approved !== 0 && (
                          <button
                            onClick={() => handleLocationStatus(loc.id, loc.approved === 1 ? "reject" : "approve", loc.location_name)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded"
                          >
                            Toggle Status
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenLocationEdit(loc)}
                          className="inline-flex p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleLocationDelete(loc.id, loc.location_name)}
                          className="inline-flex p-1.5 text-nss-red hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* PERMISSIONS TAB */}
      {/* ======================================================== */}
      {activeTab === "permissions" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Volunteer Permissions</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Volunteer Name</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Phone</th>
                  <th className="px-6 py-3">Requested On</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {permissions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-xs text-gray-400">
                      No permission requests submitted yet.
                    </td>
                  </tr>
                ) : (
                  permissions.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-bold text-gray-900">{p.requester_name}</td>
                      <td className="px-6 py-4">{p.requester_dept}</td>
                      <td className="px-6 py-4 font-mono text-xs">{p.requester_phone}</td>
                      <td className="px-6 py-4 text-xs text-gray-400">
                        {new Date(p.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {p.status === "APPROVED" && (
                          <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                            Approved
                          </span>
                        )}
                        {p.status === "PENDING" && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full animate-pulse">
                            Pending
                          </span>
                        )}
                        {p.status === "REJECTED" && (
                          <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                            Rejected
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                        {p.status === "PENDING" ? (
                          <>
                            <button
                              onClick={() => handlePermissionStatus(p.id, "APPROVED", p.requester_name)}
                              className="bg-green-100 hover:bg-green-200 text-green-800 text-xs font-bold px-2 py-1 rounded"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handlePermissionStatus(p.id, "REJECTED", p.requester_name)}
                              className="bg-red-100 hover:bg-red-200 text-red-800 text-xs font-bold px-2 py-1 rounded"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handlePermissionStatus(p.id, p.status === "APPROVED" ? "REJECTED" : "APPROVED", p.requester_name)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-2.5 py-1 rounded"
                          >
                            Toggle Approval
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VILLAGE ADD/EDIT MODAL */}
      {/* ======================================================== */}
      {villageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-lg">
                {editingVillage ? "Edit Village Details" : "Register Survey Village"}
              </h3>
              <button
                onClick={() => setVillageModal(false)}
                className="text-gray-400 hover:text-gray-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleVillageSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Village Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rampur, Sunderpur"
                  value={villageForm.village_name}
                  onChange={(e) => setVillageForm({ ...villageForm, village_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    District
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="District name"
                    value={villageForm.district}
                    onChange={(e) => setVillageForm({ ...villageForm, district: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="State name"
                    value={villageForm.state}
                    onChange={(e) => setVillageForm({ ...villageForm, state: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  placeholder="Brief description of the village, population, or survey goals..."
                  value={villageForm.description}
                  onChange={(e) => setVillageForm({ ...villageForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setVillageModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center space-x-1"
                >
                  <Save className="h-4.5 w-4.5" />
                  <span>{actionLoading ? "Saving..." : "Save Registry"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* LOCATION EDIT MODAL */}
      {/* ======================================================== */}
      {locationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-lg">Edit Location details</h3>
              <button
                onClick={() => setLocationModal(false)}
                className="text-gray-400 hover:text-gray-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleLocationSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Location Name
                </label>
                <input
                  type="text"
                  required
                  value={locationForm.location_name}
                  onChange={(e) => setLocationForm({ ...locationForm, location_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  value={locationForm.category}
                  onChange={(e) => setLocationForm({ ...locationForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.00000001"
                    required
                    value={locationForm.latitude}
                    onChange={(e) => setLocationForm({ ...locationForm, latitude: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.00000001"
                    required
                    value={locationForm.longitude}
                    onChange={(e) => setLocationForm({ ...locationForm, longitude: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={locationForm.description}
                  onChange={(e) => setLocationForm({ ...locationForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setLocationModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center space-x-1"
                >
                  <Save className="h-4.5 w-4.5" />
                  <span>{actionLoading ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
