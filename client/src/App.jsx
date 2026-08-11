import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import VillageDetail from "./pages/VillageDetail";
import LocationDetail from "./pages/LocationDetail";
import RequestPermission from "./pages/RequestPermission";
import AddLocation from "./pages/AddLocation";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";

// Errors
import NotFound from "./pages/Errors/NotFound";
import Forbidden from "./pages/Errors/Forbidden";
import ServerError from "./pages/Errors/ServerError";

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-50 relative">
        {/* Global Centered Glassmorphism Background Logo */}
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
          {/* Subtle colored glow behind the glass */}
          <div className="absolute w-[280px] h-[280px] sm:w-[450px] sm:h-[450px] rounded-full bg-gradient-to-tr from-nss-blue/15 to-nss-red/10 blur-[60px] opacity-70"></div>
          
          {/* Glass Card */}
          <div className="w-[300px] h-[300px] sm:w-[480px] sm:h-[480px] rounded-full flex items-center justify-center bg-white/[0.08] border border-white/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(15,44,89,0.06),inset_0_0_30px_rgba(255,255,255,0.2)]">
            <img 
              src="/nss-logo.png" 
              alt="NSS Logo Watermark" 
              className="w-3/5 h-3/5 object-contain opacity-[0.20] select-none"
            />
          </div>
        </div>

        <Navbar />
        
        {/* Main Content Area */}
        <main className="flex-grow relative z-10">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/volunteer" element={<VolunteerDashboard />} />
            <Route path="/village/:id" element={<VillageDetail />} />
            <Route path="/location/:id" element={<LocationDetail />} />
            <Route path="/request-permission" element={<RequestPermission />} />
            <Route path="/add-location" element={<AddLocation />} />
            <Route path="/login" element={<Login />} />
            
            {/* Protected Admin Routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Error Handlers */}
            <Route path="/403" element={<Forbidden />} />
            <Route path="/500" element={<ServerError />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </Router>
  );
}
