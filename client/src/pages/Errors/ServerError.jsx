import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function ServerError() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-md">
        <div className="bg-rose-50 text-nss-red inline-flex p-4 rounded-full mb-4">
          <AlertCircle className="h-10 w-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">500</h1>
        <h2 className="text-xl font-bold text-gray-800 mt-2">Server Connection Error</h2>
        <p className="text-sm text-gray-500 mt-3 leading-relaxed">
          The database is currently unreachable or the backend server is offline. Please wait a minute and reload the page.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-8 bg-nss-blue hover:bg-nss-blue-light text-white font-bold px-6 py-2.5 rounded-lg text-sm inline-flex items-center space-x-1.5 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Reload Page</span>
        </button>
      </div>
    </div>
  );
}
