import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { villageService } from "../services/api";
import { Search, MapPin, Compass, HelpCircle, Landmark } from "lucide-react";

export default function Home() {
  const [villages, setVillages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVillages = async (query = "") => {
    setLoading(true);
    try {
      const data = await villageService.getAll(query);
      setVillages(data);
      setError("");
    } catch (err) {
      console.error("Error fetching villages:", err);
      setError("Failed to load villages. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillages();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVillages(searchQuery);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner Section */}
      <div className="bg-gradient-to-r from-nss-blue to-nss-blue-light text-white rounded-2xl p-8 sm:p-12 mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
          <Compass className="w-80 h-80 transform translate-x-12 translate-y-12" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <span className="bg-nss-red text-xs uppercase font-bold tracking-widest px-3 py-1 rounded-full text-white inline-block mb-4 shadow-sm">
            NSS Village Survey Operations
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            Controlled Location Registry for Volunteers
          </h1>
          <p className="text-base sm:text-lg text-gray-200 leading-relaxed mb-6">
            GramMap coordinates and approves locations discovered during NSS village surveys. Quickly search villages, browse mapped locations, and help eliminate direction ambiguity for future teams.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/request-permission"
              className="bg-nss-red hover:bg-nss-red-dark text-white px-5 py-2.5 rounded-lg font-bold transition-all hover:shadow-md transform hover:-translate-y-0.5"
            >
              Get Submission Permission
            </Link>
            <a
              href="#village-list"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-lg font-bold transition-all"
            >
              Browse Villages
            </a>
          </div>
        </div>
      </div>

      {/* Statistics / Description Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start space-x-4">
          <div className="bg-nss-blue-pale p-3 rounded-lg text-nss-blue">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-1">Centralized Registry</h3>
            <p className="text-sm text-gray-600">
              Approved locations are locked and stored centrally. Volunteers access directions immediately.
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start space-x-4">
          <div className="bg-nss-blue-pale p-3 rounded-lg text-nss-blue">
            <Landmark className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-1">Offline Coordinates</h3>
            <p className="text-sm text-gray-600">
              Capture GPS coordinates automatically using browser geolocation, even in remote sites.
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start space-x-4">
          <div className="bg-nss-blue-pale p-3 rounded-lg text-nss-blue">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-1">Admin Approved</h3>
            <p className="text-sm text-gray-600">
              Controls duplicate data by requiring admin review and approval before becoming visible.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar & Village Header */}
      <div id="village-list" className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">Surveyed Villages</h2>
            <p className="text-sm text-gray-500 mt-1">Select a village to view its approved locations and GIS map.</p>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex items-center w-full md:w-96">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search by name, district, or state..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nss-blue-light focus:border-transparent transition-all"
              />
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-gray-400" />
            </div>
            <button
              type="submit"
              className="ml-2 bg-nss-blue hover:bg-nss-blue-light text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Loading & Empty States */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nss-blue"></div>
          <p className="text-gray-500 text-sm mt-4">Loading surveyed villages...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-6 text-center">
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => fetchVillages()}
            className="mt-3 bg-red-100 hover:bg-red-200 text-red-800 px-4 py-1.5 rounded text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      ) : villages.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
          <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-bold text-gray-900 text-lg">No villages found</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto mt-2">
            We couldn&apos;t find any villages matching &quot;{searchQuery}&quot;. Ask an admin to create a new village registry in the database.
          </p>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                fetchVillages("");
              }}
              className="mt-4 text-nss-blue font-bold text-sm hover:underline"
            >
              Clear Search Query
            </button>
          )}
        </div>
      ) : (
        /* Village Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {villages.map((village) => (
            <Link
              key={village.id}
              to={`/village/${village.id}`}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-nss-blue-light flex flex-col justify-between group"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-nss-blue-pale text-nss-blue text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">
                    {village.state || "NSS Site"}
                  </span>
                  <span className="text-xs text-gray-500">ID: #{village.id}</span>
                </div>
                <h3 className="font-extrabold text-gray-900 text-lg group-hover:text-nss-blue transition-colors">
                  {village.village_name}
                </h3>
                <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">
                  District: {village.district || "Unspecified"}
                </p>
                <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                  {village.description || "No description provided. Select this village to add locations."}
                </p>
              </div>
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-nss-blue font-bold group-hover:underline">
                  View Approved Locations &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
