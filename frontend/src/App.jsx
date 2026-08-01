import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import DistrictSelect from './pages/DistrictSelect';
import Login from './pages/Login';
import ManagerDashboard from './pages/ManagerDashboard';
import DistrictDashboard from './pages/DistrictDashboard';
import Forecasting from './pages/Forecasting';
import RedistributionView from './pages/RedistributionView';

function MainContent({ selectedDistrict, onBackToDistricts }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(
    user?.role === 'District Officer' ? 'district' : 'manager'
  );

  if (!user) {
    return <Login selectedDistrict={selectedDistrict} onBack={onBackToDistricts} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col selection:bg-blue-600 selection:text-white font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1">
        {activeTab === 'manager' && <ManagerDashboard />}
        {activeTab === 'redistribution' && <RedistributionView />}
        {activeTab === 'district' && <DistrictDashboard />}
        {activeTab === 'forecasting' && <Forecasting />}
      </main>

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-bold text-gray-600">MedTrack</span> — Govt. Medicine Expiry & Redistribution System
          </div>
          <div>
            District Health Administration Grid • Zero-Waste Pharmaceutical Protocol
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  return (
    <AuthProvider>
      {!selectedDistrict ? (
        <DistrictSelect onSelectDistrict={setSelectedDistrict} />
      ) : (
        <MainContent 
          selectedDistrict={selectedDistrict} 
          onBackToDistricts={() => setSelectedDistrict(null)} 
        />
      )}
    </AuthProvider>
  );
}
