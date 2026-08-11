import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { villageService, locationService, permissionService, authService } from "../services/api";
import { useGeolocation } from "../hooks/useGeolocation";
import LocationMap from "../components/LocationMap";
import { 
  ArrowLeft, MapPin, Landmark, Upload, Compass, 
  AlertTriangle, ShieldAlert, CheckCircle, Navigation 
} from "lucide-react";

export default function AddLocation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { coordinates, error: geoError, loading: geoLoading, getLocation, setCoordinates } = useGeolocation();

  // Authentication state
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [volunteerPhone, setVolunteerPhone] = useState("");
  const [villageLimitError, setVillageLimitError] = useState("");

  // Data states
  const [villages, setVillages] = useState([]);
  const [formData, setFormData] = useState({
    village_id: "",
    location_name: "",
    category: "",
    description: ""
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Duplicate Warning States
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [duplicateList, setDuplicateList] = useState([]);
  const [bypassWarning, setBypassWarning] = useState(false);

  // General Status States
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const CATEGORIES = [
    "Temple", "Pond", "Lake", "School", "Hospital", "Anganwadi", 
    "Borewell", "Water Tank", "Panchayat Office", "Community Hall", 
    "Survey Point", "Other"
  ];

  // Parse query parameter villageId if present
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const vId = queryParams.get("villageId");
    if (vId) {
      setFormData((prev) => ({ ...prev, village_id: vId }));
    }
    const lat = queryParams.get("lat");
    const lng = queryParams.get("lng");
    if (lat && lng) {
      setCoordinates({
        latitude: parseFloat(lat),
        longitude: parseFloat(lng)
      });
    }
  }, [location.search, setCoordinates]);

  // Check village location limit dynamically
  useEffect(() => {
    if (formData.village_id && villages.length > 0) {
      const selectedVillage = villages.find(v => v.id === parseInt(formData.village_id));
      if (selectedVillage && selectedVillage.totalLocations >= 15) {
        setVillageLimitError("Maximum location limit reached. Each village can contain a maximum of 15 locations.");
      } else {
        setVillageLimitError("");
      }
    } else {
      setVillageLimitError("");
    }
  }, [formData.village_id, villages]);

  // 1. Verify Admin or Volunteer Approval status on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      // First check if an admin session exists
      const admin = authService.getCurrentUser();
      const adminToken = localStorage.getItem("adminToken");
      
      if (admin && adminToken) {
        setIsAuthorized(true);
        setIsAdminSession(true);
        try {
          const villageData = await villageService.getAll();
          setVillages(villageData);
        } catch (err) {
          console.error("Error loading villages for admin:", err);
        } finally {
          setAuthChecking(false);
        }
        return;
      }

      // If not admin, check volunteer credentials
      const volunteerToken = localStorage.getItem("volunteerToken");
      const savedUser = permissionService.getSavedVolunteer();

      if (!volunteerToken) {
        setIsAuthorized(false);
        setAuthChecking(false);
        return;
      }

      // If we have saved user and it's approved, trust it
      if (savedUser && savedUser.status === "APPROVED") {
        setIsAuthorized(true);
        setVolunteerPhone(savedUser.phone);
        try {
          const villageData = await villageService.getAll();
          setVillages(villageData);
        } catch (err) {
          console.error("Error loading villages:", err);
        }
        setAuthChecking(false);
        return;
      }

      try {
        const res = await permissionService.getCurrentVolunteer();
        if (res.user && res.user.status === "APPROVED") {
          setIsAuthorized(true);
          setVolunteerPhone(res.user.phone);
          // Fetch villages for dropdown list
          const villageData = await villageService.getAll();
          setVillages(villageData);
        } else {
          setIsAuthorized(false);
        }
      } catch (err) {
        console.error("Error verifying permission:", err);
        setIsAuthorized(false);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuthStatus();
  }, []);

  // 2. Fetch browser coordinates automatically when authorized, but only if not pre-provided in query params
  useEffect(() => {
    if (isAuthorized) {
      const queryParams = new URLSearchParams(location.search);
      const lat = queryParams.get("lat");
      const lng = queryParams.get("lng");
      if (!lat || !lng) {
        getLocation();
      }
    }
  }, [isAuthorized, getLocation, location.search]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Adjust coordinates by clicking on the map manually
  const handleMapPinClick = (coords) => {
    setCoordinates(coords);
  };

  // 3. Handle Submit with Duplicate Warning Check
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.village_id) {
      setError("Please select a target village.");
      return;
    }
    if (!formData.category) {
      setError("Please select a location category.");
      return;
    }
    if (!coordinates) {
      setError("Coordinates are required. Please enable location services and fetch your GPS coordinates.");
      return;
    }

    // Check if the selected village is already at limit
    const selectedVillage = villages.find(v => v.id === parseInt(formData.village_id));
    if (selectedVillage && selectedVillage.totalLocations >= 15) {
      setError("Maximum location limit reached. Each village can contain a maximum of 15 locations.");
      return;
    }

    setLoading(true);

    try {
      // Run duplicate check API if warning hasn't been bypassed yet
      if (!bypassWarning) {
        const dupCheck = await locationService.checkDuplicate(
          coordinates.latitude,
          coordinates.longitude,
          formData.village_id
        );

        if (dupCheck.isDuplicate) {
          setDuplicateList(dupCheck.duplicates);
          setDuplicateWarning(true);
          setLoading(false);
          return;
        }
      }

      // Proceed with file upload and form insertion
      const payload = new FormData();
      payload.append("village_id", formData.village_id);
      payload.append("location_name", formData.location_name);
      payload.append("category", formData.category);
      payload.append("description", formData.description);
      payload.append("latitude", coordinates.latitude);
      payload.append("longitude", coordinates.longitude);
      payload.append("phone", volunteerPhone);
      
      if (imageFile) {
        payload.append("image", imageFile);
      }

      await locationService.submit(payload);
      setSuccess(true);
      setFormData({
        village_id: "",
        location_name: "",
        category: "",
        description: ""
      });
      setImageFile(null);
      setImagePreview(null);
      setBypassWarning(false);
      setDuplicateWarning(false);
    } catch (err) {
      console.error("Submission error:", err);
      setError(err.response?.data?.message || "Failed to submit survey location.");
    } finally {
      setLoading(false);
    }
  };

  // Bypass warning handler
  const handleBypassSubmit = () => {
    setBypassWarning(true);
    setDuplicateWarning(false);
    // Trigger submit flow again with bypassed flag
    setTimeout(() => {
      document.getElementById("location-form").dispatchEvent(
        new Event("submit", { cancelable: true, bubbles: true })
      );
    }, 100);
  };

  if (authChecking) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
        <p className="text-gray-500 text-sm mt-4">Verifying volunteer permissions...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-2xl p-8 shadow-sm">
          <ShieldAlert className="h-16 w-16 text-amber-600 mx-auto mb-4" />
          <h2 className="text-2xl font-extrabold mb-2">Volunteer Access Required</h2>
          <p className="text-sm mb-6 leading-relaxed">
            Only approved volunteers are authorized to register survey locations. You must submit a permission request and be approved by the coordinator before using this form.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/request-permission"
              className="bg-nss-blue hover:bg-nss-blue-light text-white font-bold px-6 py-2.5 rounded-lg text-sm transition-colors"
            >
              Request Permission
            </Link>
            <Link
              to="/"
              className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 font-bold px-6 py-2.5 rounded-lg text-sm transition-colors"
            >
              Back to Home
            </Link>
          </div>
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
          className="inline-flex items-center text-sm font-semibold text-nss-blue hover:underline"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Directory
        </Link>
      </div>

      <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Register Survey Location</h1>
      {isAdminSession ? (
        <p className="text-sm text-green-700 mb-8 border-b border-gray-200 pb-4 flex items-center space-x-1.5 font-semibold">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span>Logged in as <strong>Administrator</strong>. Submissions will bypass review and be auto-approved immediately.</span>
        </p>
      ) : (
        <p className="text-sm text-gray-500 mb-8 border-b border-gray-200 pb-4">
          Approved volunteer session: <strong>{localStorage.getItem("volunteerName")} ({localStorage.getItem("volunteerEmail")})</strong>. Submissions will enter a pending state for coordinator approval.
        </p>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-xl p-5 mb-8 flex items-start space-x-3">
          <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
          <div>
            <h3 className="font-bold text-lg">Location Registered Successfully!</h3>
            <p className="text-sm text-green-600 mt-1 leading-relaxed">
              {isAdminSession 
                ? "The coordinates and images have been saved and approved immediately. The location is now live."
                : "The coordinates and images have been saved in a Pending Review status. It will appear publicly as soon as the administrator verifies and approves the submission."}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 text-sm mb-8">
          {error}
        </div>
      )}

      {/* Duplicate Location Warning Modal/Block */}
      {duplicateWarning && (
        <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-xl p-6 mb-8 shadow-sm">
          <div className="flex items-start space-x-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-amber-600 mt-0.5 animate-bounce" />
            <div>
              <h3 className="font-extrabold text-lg">Possible Duplicate Location Found!</h3>
              <p className="text-sm text-amber-800 leading-relaxed mt-1">
                Our database detected existing survey coordinates located within <strong>20 meters</strong> of your current marker. Please verify that you are not creating a duplicate record.
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-amber-200 p-4 mb-4 divide-y divide-gray-100">
            {duplicateList.map((dup) => (
              <div key={dup.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-gray-900">{dup.location_name}</span>
                  <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded ml-2 font-semibold">{dup.category}</span>
                </div>
                <span className="text-amber-700 font-bold">Distance: {dup.distance} meters away</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleBypassSubmit}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors"
            >
              Bypass &amp; Submit Anyway
            </button>
            <button
              onClick={() => {
                setDuplicateWarning(false);
                setBypassWarning(false);
              }}
              className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 font-bold px-4 py-2 rounded-lg text-xs transition-colors"
            >
              Cancel &amp; Edit Details
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input fields Panel */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <form id="location-form" onSubmit={handleSubmit} className="space-y-5">
              
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Select Village
                </label>
                <select
                  name="village_id"
                  required
                  value={formData.village_id}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all cursor-pointer"
                >
                  <option value="">-- Choose target village --</option>
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.village_name} ({v.district}, {v.state})
                    </option>
                  ))}
                </select>
                {villageLimitError && (
                  <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs flex items-center space-x-1.5 font-semibold mt-2 animate-pulse">
                    <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>{villageLimitError}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Location Name
                </label>
                <input
                  type="text"
                  name="location_name"
                  required
                  placeholder="e.g. Government School, Community Borewell"
                  value={formData.location_name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all cursor-pointer"
                >
                  <option value="">-- Choose category --</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  rows="3"
                  placeholder="Provide landmarks, structure details, or access details..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
                ></textarea>
              </div>

              {/* Photo upload input */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Photo Upload
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl px-4 py-6 bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors w-full">
                    <div className="text-center">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-1.5" />
                      <span className="text-xs font-semibold text-gray-600 block">
                        {imageFile ? imageFile.name : "Select Image Photo"}
                      </span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">JPG, PNG, WEBP (Max 5MB)</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {imagePreview && (
                    <div className="h-20 w-20 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0">
                      <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !!villageLimitError}
                className="w-full bg-nss-blue hover:bg-nss-blue-light disabled:bg-gray-400 text-white font-bold py-2.5 rounded-lg text-sm transition-colors mt-4"
              >
                {loading ? "Submitting Location Details..." : "Confirm & Register Location"}
              </button>
            </form>
          </div>
        </div>

        {/* Coordinates and Leaflet Preview Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center">
                <Compass className="h-5 w-5 mr-2 text-nss-blue" />
                <span>Captured Coordinates</span>
              </h3>
              <button
                onClick={getLocation}
                disabled={geoLoading}
                className="text-xs font-bold text-nss-red hover:underline flex items-center space-x-1"
              >
                <Navigation className={`h-3.5 w-3.5 ${geoLoading ? "animate-spin" : ""}`} />
                <span>Refetch GPS</span>
              </button>
            </div>

            {geoLoading && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center text-xs text-gray-500 animate-pulse mb-4">
                Accessing hardware GPS services... Please approve browser permission prompts.
              </div>
            )}

            {geoError && (
              <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs mb-4">
                {geoError}
              </div>
            )}

            {coordinates ? (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-nss-blue-pale p-3 rounded-lg border border-blue-100">
                  <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Latitude</span>
                  <span className="text-sm font-extrabold text-nss-blue block mt-0.5">{coordinates.latitude.toFixed(6)}</span>
                </div>
                <div className="bg-nss-blue-pale p-3 rounded-lg border border-blue-100">
                  <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Longitude</span>
                  <span className="text-sm font-extrabold text-nss-blue block mt-0.5">{coordinates.longitude.toFixed(6)}</span>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-4 text-center text-xs mb-4">
                Coordinates missing. Enable GPS to capture your location.
              </div>
            )}

            {/* Live preview map */}
            <div className="h-72 rounded-xl overflow-hidden border border-gray-200 relative shadow-inner">
              {coordinates ? (
                <LocationMap
                  previewMode={true}
                  center={[coordinates.latitude, coordinates.longitude]}
                  zoom={16}
                  onMapClick={handleMapPinClick}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                  <MapPin className="h-10 w-10 mb-1" />
                  <span className="text-xs">Awaiting Geolocation Data</span>
                </div>
              )}
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100 text-[10px] text-gray-500 leading-relaxed">
              <strong>Tip:</strong> If coordinates are slightly inaccurate, you can click/tap directly on the map preview above to drag/move the marker pin to the exact location.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
