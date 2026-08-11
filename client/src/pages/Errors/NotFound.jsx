import React from "react";
import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-md">
        <div className="bg-nss-blue-pale text-nss-blue inline-flex p-4 rounded-full mb-4 animate-spin">
          <Compass className="h-10 w-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-gray-800 mt-2">Page Not Found</h2>
        <p className="text-sm text-gray-500 mt-3 leading-relaxed">
          The village registry or survey coordinates page you are searching for does not exist or has been deleted.
        </p>
        <Link
          to="/"
          className="mt-8 bg-nss-blue hover:bg-nss-blue-light text-white font-bold px-6 py-2.5 rounded-lg text-sm inline-flex items-center space-x-1.5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home Directory</span>
        </Link>
      </div>
    </div>
  );
}
