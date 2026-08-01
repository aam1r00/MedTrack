import React from 'react';
import { Building2, MapPin } from 'lucide-react';

export default function DistrictSelect({ onSelectDistrict }) {
  const districts = [
    { id: 'New Delhi', name: 'New Delhi', color: 'border-blue-500' },
    { id: 'Noida', name: 'Noida', color: 'border-emerald-500' },
    { id: 'Aligarh', name: 'Aligarh', color: 'border-indigo-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Dynamic Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-80 h-80 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="z-10 w-full max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-full shadow-md mb-6 border border-gray-100">
            <Building2 className="w-12 h-12 text-blue-700" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-4">
            Select Your <span className="text-blue-700">District</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto font-medium">
            Choose your administrative region to access the Medicine Expiry & Redistribution Grid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {districts.map((district) => (
            <button
              key={district.id}
              onClick={() => onSelectDistrict(district.id)}
              className={`group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-t-4 ${district.color}`}
            >
              <div className="absolute top-4 right-4 text-gray-200 group-hover:text-blue-100 transition-colors">
                <MapPin className="w-8 h-8" />
              </div>
              <div className="flex flex-col items-center text-center space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-gray-50 group-hover:bg-blue-50 transition-colors`}>
                  <Building2 className={`w-8 h-8 text-gray-600 group-hover:text-blue-600`} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{district.name}</h3>
                  <p className="text-sm text-gray-500 mt-2 font-medium">District Health Network</p>
                </div>
              </div>
              <div className="mt-6 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="bg-blue-50 text-blue-700 text-sm font-semibold py-2 px-4 rounded-lg text-center">
                  Access Gateway →
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
