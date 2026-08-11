import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function Forbidden() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-md">
        <div className="bg-red-50 text-nss-red inline-flex p-4 rounded-full mb-4">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">403</h1>
        <h2 className="text-xl font-bold text-gray-800 mt-2">Access Forbidden</h2>
        <p className="text-sm text-gray-500 mt-3 leading-relaxed">
          You do not have the required permissions to access this administrative portal. Volunteers must be approved by the NSS coordinator.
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
