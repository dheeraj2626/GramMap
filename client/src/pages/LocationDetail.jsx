import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { locationService } from "../services/api";
import LocationMap from "../components/LocationMap";
import { ArrowLeft, Compass, Calendar, Navigation, Landmark, Info } from "lucide-react";

export default function LocationDetail() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLocation = async () => {
      setLoading(true);
      try {
        const data = await locationService.getById(id);
        setLocation(data);
        setError("");
      } catch (err) {
        console.error("Error loading location details:", err);
        setError("Failed to load location details. It might have been deleted or does not exist.");
      } finally {
        setLoading(false);
      }
    };

    fetchLocation();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
        <p className="text-gray-500 text-sm mt-4">Loading location records...</p>
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-8 max-w-lg mx-auto shadow-sm">
          <h2 className="text-xl font-bold mb-2">Error Loading Page</h2>
          <p className="text-sm mb-6">{error || "Location was not found."}</p>
          <Link
            to="/"
            className="inline-flex items-center text-sm font-semibold bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-md transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const navigateUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <div className="mb-6">
        <Link
          to={`/village/${location.village_id}`}
          className="inline-flex items-center text-sm font-semibold text-nss-blue hover:text-nss-blue-light transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to {location.village_name || "Village"} Registry
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Details Panel */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            {/* Image banner */}
            <div className="h-96 w-full bg-gray-100 relative">
              {location.image_url ? (
                <img
                  src={location.image_url}
                  alt={location.location_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Landmark className="h-20 w-20 mb-2" />
                  <span className="text-sm font-medium">No Survey Photo Uploaded</span>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span className="bg-nss-blue text-white text-xs uppercase font-extrabold tracking-wider px-3.5 py-1.5 rounded-full shadow-md">
                  {location.category}
                </span>
              </div>
            </div>

            {/* Title & Metadata */}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-gray-100 pb-5">
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{location.location_name}</h1>
                  <p className="text-xs text-gray-500 mt-1.5 flex items-center">
                    <MapPin className="h-3.5 w-3.5 mr-1" />
                    <span>Village: <strong>{location.village_name}</strong> &bull; District: {location.district}, {location.state}</span>
                  </p>
                </div>
                <div className="flex items-center space-x-1.5 bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold">
                  <Calendar className="h-4 w-4" />
                  <span>Survey Date: {new Date(location.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <Info className="h-4.5 w-4.5 mr-1.5 text-nss-blue" />
                  <span>Location Description</span>
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {location.description || "No description provided for this survey location."}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-4">
                <a
                  href={navigateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-nss-red hover:bg-nss-red-dark text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm transition-colors transform hover:-translate-y-0.5"
                >
                  <Navigation className="h-5 w-5 animate-pulse" />
                  <span>Navigate with Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Map Sidebar Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Compass className="h-5 w-5 mr-2 text-nss-blue" />
              <span>GIS Coordinates</span>
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4 text-center">
              <div className="bg-nss-blue-pale p-3 rounded-lg border border-blue-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Latitude</span>
                <span className="text-sm font-extrabold text-nss-blue block mt-0.5">
                  {parseFloat(location.latitude).toFixed(6)}
                </span>
              </div>
              <div className="bg-nss-blue-pale p-3 rounded-lg border border-blue-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Longitude</span>
                <span className="text-sm font-extrabold text-nss-blue block mt-0.5">
                  {parseFloat(location.longitude).toFixed(6)}
                </span>
              </div>
            </div>

            {/* Miniature Map */}
            <div className="h-64 rounded-xl overflow-hidden shadow-inner border border-gray-200">
              <LocationMap
                previewMode={true}
                center={[parseFloat(location.latitude), parseFloat(location.longitude)]}
                zoom={15}
              />
            </div>
            <p className="text-center text-[10px] text-gray-400 mt-2 leading-relaxed">
              OpenStreetMap preview centered on survey coordinates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
