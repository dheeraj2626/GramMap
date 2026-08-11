import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/*
// Fix for default Leaflet marker icons in Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});
*/

// Helper component to handle map centering and zoom changes dynamically
function ChangeMapView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || 13);
    }
  }, [center, zoom, map]);
  return null;
}

export default function LocationMap({ 
  locations = [], 
  center = [20.5937, 78.9629], // Default to center of India
  zoom = 5,
  previewMode = false,
  onMapClick = null,
  clickedMarker = null,
  clickedMarkerPopup = null
}) {
  
  // Custom click handler for preview mode map click (e.g. for manually setting coordinates)
  function MapEventsHandler() {
    const map = useMap();
    useEffect(() => {
      if (!onMapClick) return;
      const handleClicks = (e) => {
        onMapClick({
          latitude: e.latlng.lat,
          longitude: e.latlng.lng
        });
      };
      map.on("click", handleClicks);
      return () => {
        map.off("click", handleClicks);
      };
    }, [map]);
    return null;
  }

  return (
    <div className="w-full h-full min-h-[300px] bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative z-10">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <ChangeMapView center={center} zoom={zoom} />
        {onMapClick && <MapEventsHandler />}

        {previewMode && center && center[0] && center[1] && (
          <Marker position={center}>
            <Popup>Captured Position</Popup>
          </Marker>
        )}

        {clickedMarker && clickedMarker.latitude && clickedMarker.longitude && (
          <Marker 
            position={[clickedMarker.latitude, clickedMarker.longitude]}
            eventHandlers={{
              add: (e) => {
                e.target.openPopup();
              }
            }}
          >
            <Popup>{clickedMarkerPopup}</Popup>
          </Marker>
        )}

        {!previewMode && locations.map((loc) => {
          if (!loc.latitude || !loc.longitude) return null;
          const pos = [parseFloat(loc.latitude), parseFloat(loc.longitude)];
          
          return (
            <Marker key={loc.id} position={pos}>
              <Popup>
                <div className="p-1">
                  <h4 className="font-bold text-nss-blue mb-0.5 text-sm">{loc.location_name}</h4>
                  <span className="inline-block bg-nss-blue-pale text-nss-blue text-[10px] font-semibold px-2 py-0.5 rounded mb-1">
                    {loc.category}
                  </span>
                  <p className="text-xs text-gray-600 line-clamp-2 m-0">{loc.description || "No description."}</p>
                  <a 
                    href={`/location/${loc.id}`}
                    className="inline-block mt-2 text-xs font-bold text-nss-red hover:underline"
                  >
                    View Details
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
