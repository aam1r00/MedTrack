import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Pill, Activity, ArrowLeftRight, TrendingUp, ShieldCheck, UserCheck, RefreshCw, LogOut } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, switchUser, presetUsers, logout } = useAuth();
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    if (user) {
      api.getAuditLogs(user?.district || 'New Delhi').then(data => {
        setAuditLogs(data || []);
      }).catch(err => console.error(err));
    }
  }, [user]);

  return (
    <header className="z-40 shadow-md flex flex-col w-full shrink-0">
      {/* Main Logo Band */}
      <div className="bg-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => setActiveTab(user?.role === 'District Officer' ? 'district' : 'manager')}>
            <div className="flex items-center space-x-3">
              <div className="p-1.5 sm:p-2 bg-blue-800 rounded-lg shadow-sm">
                <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-black text-blue-900 leading-none tracking-tight">MedTrack</span>
                <span className="text-[10px] sm:text-xs font-bold text-gray-600 mt-0.5">Medicine Expiry & Redistribution</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="bg-[#0f2441] border-b border-[#0a182d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            
            <nav className="hidden md:flex items-center h-full">
              <button
                onClick={() => setActiveTab('manager')}
                className={`flex items-center space-x-2 px-4 h-full text-sm font-medium transition-colors ${
                  activeTab === 'manager'
                    ? 'bg-[#183b6b] text-white border-b-2 border-amber-400'
                    : 'text-gray-300 hover:bg-[#132d52] hover:text-white'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>Facility Stock</span>
              </button>

              <button
                onClick={() => setActiveTab('redistribution')}
                className={`flex items-center space-x-2 px-4 h-full text-sm font-medium transition-colors relative ${
                  activeTab === 'redistribution'
                    ? 'bg-[#183b6b] text-white border-b-2 border-amber-400'
                    : 'text-gray-300 hover:bg-[#132d52] hover:text-white'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Redistribution</span>
                <span className="flex h-2 w-2 relative ml-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              </button>

              <button
                onClick={() => setActiveTab('district')}
                className={`flex items-center space-x-2 px-4 h-full text-sm font-medium transition-colors ${
                  activeTab === 'district'
                    ? 'bg-[#183b6b] text-white border-b-2 border-amber-400'
                    : 'text-gray-300 hover:bg-[#132d52] hover:text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>District Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab('forecasting')}
                className={`flex items-center space-x-2 px-4 h-full text-sm font-medium transition-colors ${
                  activeTab === 'forecasting'
                    ? 'bg-[#183b6b] text-white border-b-2 border-amber-400'
                    : 'text-gray-300 hover:bg-[#132d52] hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Forecast</span>
              </button>
            </nav>

            {/* User Controls */}
            <div className="flex items-center h-full">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-white">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <div className="text-left hidden sm:block">
                    <div className="text-sm font-semibold">{user?.name}</div>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center space-x-2 px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="bg-[#0a182d] text-white flex text-[11px] items-center overflow-hidden">
        <div className="bg-[#b31b1b] text-white font-bold px-4 py-1.5 whitespace-nowrap flex items-center space-x-2 z-10 shadow-lg shrink-0">
          <span className="w-2 h-2 rounded-full border-2 border-white animate-pulse"></span>
          <span>What's New</span>
        </div>
        <div className="overflow-hidden flex-1 px-4 flex items-center">
          <marquee className="text-gray-300 font-medium tracking-wide" scrollamount="5">
            {auditLogs.length > 0 ? (
              auditLogs.map((log, index) => (
                <span key={log.id}>
                  <span className="text-blue-400 font-bold">[{log.facility_name}]</span> {log.action}: {log.details}
                  {index < auditLogs.length - 1 && <span className="mx-4 text-gray-500">•</span>}
                </span>
              ))
            ) : (
              <span>NOTICE: Mandatory daily stock updates for all District Hospitals. • automated inter-facility redistribution algorithm is now active.</span>
            )}
          </marquee>
        </div>
      </div>
    </header>
  );
}
