import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { villageService, authService, permissionService, locationService } from "../services/api";
import LocationMap from "../components/LocationMap";
import { 
  MapPin, Landmark, ArrowLeft, PlusCircle, Search, 
  Filter, BookOpen, Waves, Shield, HelpCircle, Compass, Trash2
} from "lucide-react";

export default function VillageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [village, setVillage] = useState(null);
  const [stats, setStats] = useState(null);
  const [locations, setLocations] = useState([]);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Authorization states
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [volunteerPhone, setVolunteerPhone] = useState("");
  const [isAdminSession, setIsAdminSession] = useState(false);

  // Quick save states
  const [clickedCoords, setClickedCoords] = useState(null);
  const [quickSaveName, setQuickSaveName] = useState("");
  const [quickSaveCategory, setQuickSaveCategory] = useState("");
  const [quickSaveSubmitting, setQuickSaveSubmitting] = useState(false);
  const [quickSaveError, setQuickSaveError] = useState("");
  const [quickSaveSuccess, setQuickSaveSuccess] = useState("");

  const CATEGORIES = [
    "All", "Temple", "Pond", "Lake", "School", "Hospital", 
    "Anganwadi", "Borewell", "Water Tank", "Panchayat Office", 
    "Community Hall", "Survey Point", "Other"
  ];

  const fetchVillageData = async () => {
    setLoading(true);
    try {
      const data = await villageService.getById(id);
      setVillage(data.village);
      setStats(data.stats);
      setLocations(data.locations);
      setError("");
    } catch (err) {
      console.error("Error fetching village details:", err);
      setError("Failed to load village details. It might have been deleted or the server is offline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillageData();
  }, [id]);

  useEffect(() => {
    const checkAuthStatus = async () => {
      const admin = authService.getCurrentUser();
      const adminToken = localStorage.getItem("adminToken");
      if (admin && adminToken) {
        setIsAuthorized(true);
        setIsAdminSession(true);
        return;
      }
      const phone = localStorage.getItem("volunteerPhone");
      if (phone) {
        setVolunteerPhone(phone);
        try {
          const res = await permissionService.checkStatus(phone);
          if (res.status === "APPROVED") {
            setIsAuthorized(true);
          }
        } catch (err) {
          console.error("Error checking volunteer status:", err);
        }
      }
    };
    checkAuthStatus();
  }, []);

  const handleMapClick = (coords) => {
    setClickedCoords(coords);
    setQuickSaveName("");
    setQuickSaveCategory("");
    setQuickSaveError("");
    setQuickSaveSuccess("");
  };

  const handleQuickSave = async () => {
    if (!quickSaveName.trim()) {
      setQuickSaveError("Location name is required.");
      return;
    }
    if (!quickSaveCategory) {
      setQuickSaveError("Please select a category.");
      return;
    }
    
    setQuickSaveSubmitting(true);
    setQuickSaveError("");
    
    try {
      const payload = new FormData();
      payload.append("village_id", id);
      payload.append("location_name", quickSaveName);
      payload.append("category", quickSaveCategory);
      payload.append("latitude", clickedCoords.latitude);
      payload.append("longitude", clickedCoords.longitude);
      payload.append("phone", volunteerPhone);
      payload.append("description", "Registered via quick map survey.");
      
      await locationService.submit(payload);
      setQuickSaveSuccess(
        isAdminSession 
          ? "Location saved and approved!" 
          : "Location saved! Pending approval."
      );
      
      // Refresh the village details to pull in the new location
      setTimeout(() => {
        fetchVillageData();
        setClickedCoords(null);
      }, 2000);
      
    } catch (err) {
      console.error("Quick save error:", err);
      setQuickSaveError(err.response?.data?.message || "Failed to save location.");
    } finally {
      setQuickSaveSubmitting(false);
    }
  };

  // Client-side filtering of locations for lightning-fast search response
  const filteredLocations = (locations || []).filter((loc) => {
    const matchesSearch = 
      loc.location_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (loc.description && loc.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = 
      selectedCategory === "All" || loc.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Calculate coordinates center for the leaflet map
  const getMapCenterAndZoom = () => {
    const locs = locations || [];
    if (locs.length === 0) {
      return { center: [20.5937, 78.9629], zoom: 5 }; // default center of India
    }

    // Find average lat/lng of approved locations to center map automatically
    let totalLat = 0;
    let totalLng = 0;
    let count = 0;

    locs.forEach((loc) => {
      if (loc.latitude && loc.longitude) {
        totalLat += parseFloat(loc.latitude);
        totalLng += parseFloat(loc.longitude);
        count++;
      }
    });

    if (count > 0) {
      return { center: [totalLat / count, totalLng / count], zoom: 14 };
    }

    return { center: [20.5937, 78.9629], zoom: 5 };
  };

  const { center, zoom } = getMapCenterAndZoom();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
        <p className="text-gray-500 text-sm mt-4">Loading village survey registry...</p>
      </div>
    );
  }

  if (error || !village) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-8 max-w-lg mx-auto shadow-sm">
          <h2 className="text-xl font-bold mb-2">Error Loading Page</h2>
          <p className="text-sm mb-6">{error || "Village registry was not found."}</p>
          <Link
            to="/"
            className="inline-flex items-center text-sm font-semibold bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-md transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Village Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-semibold text-nss-blue hover:text-nss-blue-light transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Village Directory
        </Link>
      </div>

      {/* Header section with village meta info */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center space-x-2.5 mb-2">
            <span className="bg-nss-blue-pale text-nss-blue text-xs font-bold uppercase tracking-wider px-3 py-0.5 rounded-full">
              {village.state}
            </span>
            <span className="text-gray-400 text-xs font-medium">District: {village.district}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{village.village_name}</h1>
          <p className="text-gray-600 text-sm mt-3 leading-relaxed max-w-3xl">
            {village.description || "No description recorded for this village registry."}
          </p>
        </div>
        {isAuthorized && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to={`/add-location?villageId=${village.id}`}
              className="bg-nss-red hover:bg-nss-red-dark text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center space-x-1.5 shadow-sm transition-colors"
            >
              <PlusCircle className="h-4.5 w-4.5" />
              <span>Add Location</span>
            </Link>
          </div>
        )}
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Locations</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{stats?.totalLocations || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="bg-amber-100 p-3 rounded-lg text-amber-600">
            <Landmark className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Temples</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{stats?.totalTemples || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="bg-cyan-100 p-3 rounded-lg text-cyan-600">
            <Waves className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Ponds</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{stats?.totalPonds || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Schools</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{stats?.totalSchools || 0}</p>
          </div>
        </div>
      </div>

      {/* Map Layout */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <Compass className="h-5 w-5 mr-2 text-nss-blue" />
          <span>Village Survey Map</span>
        </h2>
        <div className="h-[450px] shadow-sm rounded-xl overflow-hidden border border-gray-200 bg-white">
          <LocationMap 
            locations={locations || []} 
            center={center} 
            zoom={zoom} 
            onMapClick={handleMapClick}
            clickedMarker={clickedCoords}
            clickedMarkerPopup={
              <div className="p-2 min-w-[220px] text-gray-800">
                <h4 className="font-bold text-sm mb-2 text-nss-blue">Save Clicked Location</h4>
                
                {quickSaveSuccess ? (
                  <div className="text-xs text-green-600 font-semibold bg-green-50 p-2 rounded">
                    {quickSaveSuccess}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {quickSaveError && (
                      <div className="text-[11px] text-red-600 bg-red-50 p-1.5 rounded">
                        {quickSaveError}
                      </div>
                    )}
                    
                    {!isAuthorized ? (
                      <div className="space-y-2 text-xs">
                        <p className="text-gray-500">Only approved volunteers can save locations.</p>
                        <div className="flex space-x-2 pt-1">
                          <Link 
                            to="/request-permission"
                            className="bg-nss-blue hover:bg-nss-blue-light text-white font-bold py-1 px-2 rounded text-[10px] transition-colors"
                          >
                            Get Permission
                          </Link>
                          <Link 
                            to="/login"
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 font-bold py-1 px-2 rounded text-[10px] transition-colors"
                          >
                            Login
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-gray-500 mb-0.5">Location Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Rampur Pond" 
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-nss-blue-light"
                            value={quickSaveName}
                            onChange={(e) => setQuickSaveName(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-gray-500 mb-0.5">Category</label>
                          <select 
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-nss-blue-light"
                            value={quickSaveCategory}
                            onChange={(e) => setQuickSaveCategory(e.target.value)}
                          >
                            <option value="">-- Choose Category --</option>
                            {CATEGORIES.filter(c => c !== "All").map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="pt-1 flex items-center justify-between gap-2">
                          <button 
                            type="button"
                            disabled={quickSaveSubmitting}
                            className="bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white text-xs font-bold py-1 px-3 rounded transition-colors"
                            onClick={handleQuickSave}
                          >
                            {quickSaveSubmitting ? "Saving..." : "Save"}
                          </button>
                          
                          <Link
                            to={clickedCoords ? `/add-location?villageId=${id}&lat=${clickedCoords.latitude}&lng=${clickedCoords.longitude}` : "#"}
                            className="text-nss-red hover:underline text-[10px] font-bold"
                          >
                            Detailed Form &rarr;
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            }
          />
        </div>
      </div>

      {/* Filters and Location Listing */}
      <div>
        <div className="border-b border-gray-200 pb-5 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">Approved Survey Locations</h2>
            <p className="text-sm text-gray-500 mt-1">Showing verified locations documented by survey teams.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>

            {/* Category Select */}
            <div className="relative w-full sm:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all appearance-none cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <Filter className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <div className="absolute right-3 top-3.5 pointer-events-none w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-gray-500"></div>
            </div>
          </div>
        </div>

        {/* Location List Grid */}
        {filteredLocations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <Landmark className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-bold text-gray-900 text-lg">No locations found</h3>
            <p className="text-gray-500 text-sm max-w-md mx-auto mt-2">
              {locations.length === 0 
                ? "No approved locations have been documented for this village yet." 
                : `We couldn't find any locations matching "${searchQuery}" in category "${selectedCategory}".`}
            </p>
            {locations.length > 0 && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-4 text-nss-blue font-bold text-sm hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredLocations.map((loc) => (
              <div
                key={loc.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-nss-blue-light flex flex-col group cursor-pointer"
                onClick={() => navigate(`/location/${loc.id}`)}
              >
                {/* Photo Preview */}
                <div className="h-44 bg-gray-100 overflow-hidden relative border-b border-gray-100">
                  {loc.image_url ? (
                    <img
                      src={loc.image_url}
                      alt={loc.location_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <Landmark className="h-10 w-10 mb-1" />
                      <span className="text-xs">No Photo Available</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <span className="bg-nss-blue text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                      {loc.category}
                    </span>
                  </div>
                  {isAdminSession && (
                    <div className="absolute top-2 right-2">
                      <button
                        type="button"
                        className="bg-white/80 hover:bg-white text-nss-red p-1.5 rounded-full shadow hover:text-red-700 transition-colors"
                        title="Delete Location"
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (window.confirm(`Are you sure you want to permanently delete location "${loc.location_name}"?`)) {
                            try {
                              await locationService.delete(loc.id);
                              fetchVillageData();
                            } catch (err) {
                              console.error(err);
                              alert("Failed to delete location.");
                            }
                          }
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-base mb-1.5 group-hover:text-nss-blue transition-colors line-clamp-1">
                      {loc.location_name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {loc.description || "No description provided."}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-400">
                    <span>GPS: {parseFloat(loc.latitude).toFixed(4)}, {parseFloat(loc.longitude).toFixed(4)}</span>
                    <div className="flex items-center space-x-2">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-nss-red font-bold hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Navigate
                      </a>
                      <span className="text-gray-300">|</span>
                      <span className="text-nss-blue font-bold group-hover:underline">Details &rarr;</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
