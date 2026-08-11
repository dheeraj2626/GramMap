import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { authService, villageService } from "../services/api";
import {
  Compass, Shield, Award, Landmark, MapPin,
  BarChart2, Users, Heart, ArrowRight, Play, CheckCircle,
  HelpCircle, MessageSquare, ChevronLeft, ChevronRight, Globe
} from "lucide-react";

export default function Landing() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVolunteer, setIsVolunteer] = useState(false);
  const location = useLocation();
  const [stats, setStats] = useState({
    volunteers: 0,
    villages: 0,
    totalSubmissions: 0,
    locationsMapped: 0
  });

  useEffect(() => {
    const admin = authService.getCurrentUser();
    const token = localStorage.getItem("adminToken");
    if (admin && token) {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }

    const volunteerToken = localStorage.getItem("volunteerToken");
    const volunteerApproved = localStorage.getItem("volunteerApproved");
    if (volunteerToken && volunteerApproved === "true") {
      setIsVolunteer(true);
    } else {
      setIsVolunteer(false);
    }

    const fetchStats = async () => {
      try {
        const publicStats = await villageService.getPublicStats();
        setStats(publicStats);
      } catch (err) {
        console.error("Error loading public stats:", err);
      }
    };
    fetchStats();
  }, [location.pathname]);

  const testimonials = [
    {
      name: "Mopidevi Snjay Saahul",
      role: "NSS Program Officer",
      quote: "GramMap has simplified how we manage volunteers and track impact in our villages. It is robust, secure, and incredibly easy to use.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
    },
    {
      name: "Chatamoni Dheeraj",
      role: "Creative Head",
      quote: "Being a part of GramMap helped me contribute to meaningful change. Capturing coordinates on site takes seconds, and navigation just works.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
    },
    {
      name: "Kiran Kumar",
      role: "Nss Volunteer",
      quote: "Our village has seen real development through the efforts of volunteers. Having our resources mapped makes coordination simple.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="bg-[#030712] text-gray-200 min-h-screen relative overflow-hidden font-sans">

      {/* Centered Glassmorphism Background Logo (Landing page dark version) */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {/* Glowing backdrop matching the landing page theme */}
        <div className="absolute w-[280px] h-[280px] sm:w-[450px] sm:h-[450px] rounded-full bg-gradient-to-tr from-sky-500/10 to-emerald-500/10 blur-[85px] opacity-60"></div>
        
        {/* Glass Card */}
        <div className="w-[300px] h-[300px] sm:w-[480px] sm:h-[480px] rounded-full flex items-center justify-center bg-white/[0.02] border border-white/10 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3),inset_0_0_30px_rgba(255,255,255,0.05)]">
          <img 
            src="/nss-logo.png" 
            alt="NSS Logo Watermark" 
            className="w-3/5 h-3/5 object-contain opacity-[0.20] select-none"
          />
        </div>
      </div>

      {/* 1. Radial Glowing Backdrops */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] rounded-full bg-sky-500/10 blur-[120px]"></div>
        <div className="absolute top-[20%] right-[15%] w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[130px]"></div>
      </div>

      {/* Decorative Wave Lines overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none z-0 bg-[radial-gradient(circle_at_20%_30%,#10b981_0.5px,transparent_0.5px),radial-gradient(circle_at_70%_60%,#3b82f6_0.5px,transparent_0.5px)] bg-[size:32px_32px]"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 relative z-10">

        {/* Top Badges */}
        <div className="flex justify-center mb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 px-3.5 py-1 rounded-full text-xs font-medium text-sky-400 backdrop-blur-md"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
            </span>
            <span>Transforming Villages Through Technology</span>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Hero Left Content */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white"
            >
              Mapping <span className="bg-gradient-to-r from-sky-400 to-sky-500 bg-clip-text text-transparent">Change.</span><br />
              Empowering <span className="bg-gradient-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent">Communities.</span>
            </motion.h1>

            <motion.div variants={itemVariants} className="space-y-2">
              <h2 className="text-xl font-bold tracking-widest text-sky-400 uppercase">
                Discover. Document. Navigate.
              </h2>
              <p className="text-gray-400 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
                Connecting volunteers, village leaders, and communities through intelligent mapping and social impact initiatives. A controlled village location registry for NSS operations.
              </p>
            </motion.div>

            {/* Hero Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              {isAdmin ? (
                <>
                  <Link
                    to="/admin"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl flex items-center space-x-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-105"
                  >
                    <Shield className="h-4.5 w-4.5 text-white" />
                    <span>Admin Control Panel</span>
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Link>
                  <Link
                    to="/volunteer"
                    className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-xl font-bold flex items-center space-x-1.5 backdrop-blur-sm transition-all hover:scale-105"
                  >
                    <span>Browse Villages</span>
                  </Link>
                </>
              ) : isVolunteer ? (
                <>
                  <Link
                    to="/volunteer"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl flex items-center space-x-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-105"
                  >
                    <Users className="h-4.5 w-4.5 text-white" />
                    <span>Volunteer Portal</span>
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Link>
                  <Link
                    to="/add-location"
                    className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-xl font-bold flex items-center space-x-1.5 backdrop-blur-sm transition-all hover:scale-105"
                  >
                    <span>Add Survey Location</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/volunteer"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl flex items-center space-x-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-105"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Link>

                  <Link
                    to="/login"
                    className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-xl font-bold flex items-center space-x-1.5 backdrop-blur-sm transition-all hover:scale-105"
                  >
                    <Shield className="h-4.5 w-4.5 text-sky-400" />
                    <span>Portal Login</span>
                  </Link>
                </>
              )}
            </motion.div>

            {/* Volunteer Pile */}
            <motion.div variants={itemVariants} className="pt-4 flex items-center justify-center lg:justify-start space-x-3">
              <div className="flex -space-x-2">
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-[#030712]" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64" alt="" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-[#030712]" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=64" alt="" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-[#030712]" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64" alt="" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-[#030712]" src="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=64" alt="" />
              </div>
              <span className="text-xs text-gray-400 font-medium">
                Join <strong className="text-white">10,000+ volunteers</strong> building better villages together
              </span>
            </motion.div>
          </motion.div>

          {/* Hero Right Floating Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-5 relative"
          >
            {/* Dashboard Container */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 shadow-[0_0_50px_rgba(56,189,248,0.1)] backdrop-blur-xl relative z-10 overflow-hidden">

              {/* Top Window Actions bar */}
              <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                </div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">GramMap Dashboard</span>
              </div>

              {/* Graphic map placeholder */}
              <div className="h-44 bg-gray-950/60 rounded-xl relative border border-white/5 overflow-hidden flex items-center justify-center">

                {/* SVG glowing network map grid */}
                <svg className="w-full h-full stroke-sky-500/25 fill-none" viewBox="0 0 200 100">
                  <path d="M20,80 Q50,20 100,50 T180,20" strokeWidth="1" />
                  <path d="M10,40 Q80,90 120,30 T190,80" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Glowing map markers */}
                  <circle cx="50" cy="35" r="4" className="fill-sky-400 stroke-white animate-pulse" strokeWidth="1" />
                  <circle cx="100" cy="50" r="4" className="fill-emerald-400 stroke-white animate-pulse" strokeWidth="1" />
                  <circle cx="120" cy="30" r="4" className="fill-sky-400 stroke-white" strokeWidth="1" />
                  <circle cx="180" cy="20" r="4" className="fill-emerald-400 stroke-white" strokeWidth="1" />
                </svg>

                {/* Floating tags */}
                <div className="absolute top-4 left-4 bg-sky-500/10 border border-sky-500/20 text-[8px] text-sky-300 font-bold px-2 py-0.5 rounded backdrop-blur">
                  Pond Area
                </div>
                <div className="absolute bottom-4 right-4 bg-emerald-500/10 border border-emerald-500/20 text-[8px] text-emerald-300 font-bold px-2 py-0.5 rounded backdrop-blur">
                  Govt School
                </div>
              </div>

              {/* Stat elements inside mockup */}
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
                  <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider block">Villages</span>
                  <span className="text-base font-extrabold text-white block mt-0.5">248</span>
                  <span className="text-[7px] text-green-400 font-semibold block mt-0.5">+8 this month</span>
                </div>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
                  <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider block">Volunteers</span>
                  <span className="text-base font-extrabold text-white block mt-0.5">10,280</span>
                  <span className="text-[7px] text-green-400 font-semibold block mt-0.5">+23% this month</span>
                </div>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
                  <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider block">Projects</span>
                  <span className="text-base font-extrabold text-white block mt-0.5">156</span>
                  <span className="text-[7px] text-sky-400 font-semibold block mt-0.5">12 active</span>
                </div>
              </div>

              {/* Sparkline waveforms */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[9px] text-gray-500">
                <div className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  <span>Impact Growth</span>
                </div>
                <div className="w-20 h-4 bg-transparent">
                  <svg className="w-full h-full stroke-emerald-400 fill-none" viewBox="0 0 50 10">
                    <path d="M0,8 L10,5 L20,9 L30,3 L40,6 L50,1" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>

            </div>

            {/* Glowing Orb background */}
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 to-emerald-500/20 rounded-2xl filter blur-xl transform scale-95 opacity-50 z-0"></div>
          </motion.div>

        </div>
      </div>

      {/* 2. Horizontal Stats Bar */}
      <div className="border-t border-b border-white/5 bg-white/[0.02] backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">

            <div className="space-y-1">
              <div className="flex items-center justify-center space-x-2 text-sky-400">
                <Users className="h-5 w-5" />
                <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.volunteers}</span>
              </div>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Volunteers Registered</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center space-x-2 text-emerald-400">
                <Landmark className="h-5 w-5" />
                <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.villages}</span>
              </div>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Villages Connected</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center space-x-2 text-sky-400">
                <Compass className="h-5 w-5" />
                <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.totalSubmissions}</span>
              </div>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Total Submissions</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center space-x-2 text-emerald-400">
                <MapPin className="h-5 w-5" />
                <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.locationsMapped}</span>
              </div>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Locations Mapped</p>
            </div>

          </div>
        </div>
      </div>

      {/* 3. Features Section: "Why GramMap?" */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-sky-400 text-xs font-bold uppercase tracking-widest">Features</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">Why GramMap?</h2>
          <p className="text-gray-400 text-sm mt-3">
            GramMap provides coordinates mappings, volunteer registers, and resource registries to NSS teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Card 1 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] transition-all group">
            <div className="bg-sky-500/10 border border-sky-500/20 text-sky-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Smart Village Mapping</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Map every village with coordinates accuracy and discover real-time resources data.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] transition-all group">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Volunteer Management</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Manage volunteers efficiently and assign coordinate mapping tasks with admin approvals.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] transition-all group">
            <div className="bg-sky-500/10 border border-sky-500/20 text-sky-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <BarChart2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Impact Tracking</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Track real-world development impact with maps coordinates details and statistical summaries.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] transition-all group">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <Landmark className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Project Monitoring</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Monitor active survey operations in real-time and ensure data registry transparency.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] transition-all group">
            <div className="bg-sky-500/10 border border-sky-500/20 text-sky-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Real-Time Analytics</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Generate graphs, status distribution summaries, and coordinate maps directly.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] transition-all group">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform">
              <Heart className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Community Engagement</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Foster volunteer coordination and build a strong social mapping impact system.
            </p>
          </div>

        </div>
      </div>

      {/* 4. Timeline NSS Impact Journey */}
      <div className="border-t border-white/5 bg-white/[0.01] py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Title Block */}
            <div className="lg:col-span-4 space-y-4">
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">NSS Impact Journey</span>
              <h2 className="text-3xl font-extrabold text-white">From Action to Impact</h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                Every survey step we take together creates a lasting coordinates history reference and improves access.
              </p>
            </div>

            {/* Timeline Steps Block */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-5 gap-6 relative">

              {/* Step 1 */}
              <div className="space-y-3 relative z-10">
                <span className="text-3xl font-extrabold text-sky-400/30 block">01</span>
                <h4 className="font-bold text-white text-sm">Volunteer Application</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Register with your phone number and department to get approved.
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-3 relative z-10">
                <span className="text-3xl font-extrabold text-emerald-400/30 block">02</span>
                <h4 className="font-bold text-white text-sm">Village Registries</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Identify villages and document details with coordinator approvals.
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-3 relative z-10">
                <span className="text-3xl font-extrabold text-sky-400/30 block">03</span>
                <h4 className="font-bold text-white text-sm">Coordinates Survey</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Pinpoint points of interest with hardware GPS coordinates.
                </p>
              </div>

              {/* Step 4 */}
              <div className="space-y-3 relative z-10">
                <span className="text-3xl font-extrabold text-emerald-400/30 block">04</span>
                <h4 className="font-bold text-white text-sm">Review &amp; Lock</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Administrator approves submission to avoid duplicate pins.
                </p>
              </div>

              {/* Step 5 */}
              <div className="space-y-3 relative z-10">
                <span className="text-3xl font-extrabold text-sky-400/30 block">05</span>
                <h4 className="font-bold text-white text-sm">Google Navigation</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Future survey teams load maps and navigate immediately.
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* 5. Testimonial Carousels ("Voices of Change") */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 sm:p-12 shadow-xl backdrop-blur-xl relative">

          <div className="flex items-center space-x-2.5 mb-6 text-sky-400 justify-center">
            <MessageSquare className="h-6 w-6" />
            <span className="font-bold text-sm uppercase tracking-wider">Voices of Change</span>
          </div>

          <div className="text-center max-w-3xl mx-auto relative h-48 flex items-center justify-center">
            <p className="text-white text-lg sm:text-xl font-medium leading-relaxed italic">
              &ldquo;{testimonials[activeTestimonial].quote}&rdquo;
            </p>
          </div>

          {/* Testimonial Author details */}
          <div className="flex flex-col items-center mt-6">
            <img
              src={testimonials[activeTestimonial].avatar}
              alt={testimonials[activeTestimonial].name}
              className="h-14 w-14 rounded-full object-cover border-2 border-sky-400 shadow-md mb-2"
            />
            <span className="font-bold text-white text-sm">{testimonials[activeTestimonial].name}</span>
            <span className="text-[10px] text-gray-500 font-semibold uppercase mt-0.5">
              {testimonials[activeTestimonial].role}
            </span>
          </div>

          {/* Carousel Arrows */}
          <div className="flex items-center justify-center space-x-4 mt-8">
            <button
              onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
              className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-full text-white transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex space-x-1.5">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`h-1.5 rounded-full transition-all ${idx === activeTestimonial ? "w-6 bg-sky-400" : "w-1.5 bg-gray-600"
                    }`}
                />
              ))}
            </div>
            <button
              onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
              className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-full text-white transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

        </div>
      </div>

      {/* 6. Join CTA Banner */}
      <div className="border-t border-white/5 py-20 bg-gradient-to-b from-transparent to-white/[0.01] relative z-10">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Join the Movement. Build Better Villages.
          </h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto leading-relaxed">
            Be a part of the change. Join thousands of survey volunteers working together to map, register and document community resources.
          </p>
          <div className="flex justify-center space-x-4">
            {isAdmin ? (
              <>
                <Link
                  to="/admin"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors flex items-center space-x-1.5 hover:scale-105 transition-transform"
                >
                  <span>Go to Admin Panel</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/volunteer"
                  className="bg-transparent hover:bg-white/5 text-white border border-white/20 px-6 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  Browse Villages
                </Link>
              </>
            ) : isVolunteer ? (
              <>
                <Link
                  to="/volunteer"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors flex items-center space-x-1.5 hover:scale-105 transition-transform"
                >
                  <span>Volunteer Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/add-location"
                  className="bg-transparent hover:bg-white/5 text-white border border-white/20 px-6 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  Add Location
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/request-permission"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors flex items-center space-x-1.5"
                >
                  <span>Become Volunteer</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="bg-transparent hover:bg-white/5 text-white border border-white/20 px-6 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  Portal Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 7. Footer */}
      <footer className="border-t border-white/5 bg-black/50 backdrop-blur-xl relative z-10 py-12 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <img 
                src="/nss-logo.png" 
                alt="NSS Logo" 
                className="h-8 w-8 object-contain bg-white rounded-full p-0.5" 
              />
              <span className="font-bold text-white text-base tracking-wide">GramMap</span>
            </div>
            <p className="leading-relaxed text-[11px]">
              Empowering communities through technology, coordinates mapping, and collective volunteer field surveys.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3 uppercase tracking-wider">About GramMap</h4>
            <ul className="space-y-1.5">
              <li><Link to="/" className="hover:text-white">Our Mission</Link></li>
              <li><Link to="/" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/" className="hover:text-white">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3 uppercase tracking-wider">NSS Details</h4>
            <ul className="space-y-1.5">
              <li><Link to="/" className="hover:text-white">About National Service Scheme</Link></li>
              <li><Link to="/" className="hover:text-white">NSS Guidelines</Link></li>
              <li><Link to="/" className="hover:text-white">NSS Programs</Link></li>
              <li><Link to="/" className="hover:text-white">NSS Events</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm mb-3 uppercase tracking-wider">Contact Info</h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>Email: dheeraj206yadav@gmail.com</li>
              <li>Phone: +91 8340070092</li>
              <li>Location: Hyderabad, Telangana,India</li>
            </ul>
            <div className="flex space-x-2.5 pt-2">
              <Globe className="h-4.5 w-4.5 text-gray-500 hover:text-white cursor-pointer" />
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5 pt-8 text-center">
          <p>&copy; {new Date().getFullYear()} GramMap. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
