import React from "react";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white font-semibold text-lg mb-3">GramMap</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              A centralized village registry platform built for the National Service Scheme (NSS) survey operations. Effectively documenting resources and points of interest to optimize community service planning.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold text-lg mb-3">About NSS</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              The National Service Scheme is an Indian government-sponsored public service program conducted by the Ministry of Youth Affairs and Sports. The motto of NSS is <strong>&quot;Not Me But You&quot;</strong>.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold text-lg mb-3">Controlled Access Notice</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              This application is a controlled village-location registry. All submissions must be reviewed and approved by the administrator before becoming publicly visible. Not a public crowdsourced tool.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-xs flex flex-col sm:flex-row items-center justify-between">
          <p>&copy; {new Date().getFullYear()} GramMap Platform. All rights reserved.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            <span>Built with</span>
            <Heart className="h-3 w-3 text-nss-red mx-1 fill-nss-red" />
            <span>for NSS Survey Operations.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
