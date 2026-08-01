import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Pill, ArrowRight, ArrowLeft, Lock, User, Building2 } from 'lucide-react';

export default function Login({ selectedDistrict, onBack }) {
  const { loginUser, presetUsers } = useAuth();
  
  // Dynamically filter users by district from the database
  const districtUsers = presetUsers.filter(u => u.district === selectedDistrict);
  
  const [role, setRole] = useState('District Officer');
  const [facilityId, setFacilityId] = useState('');
  const [password, setPassword] = useState('');

  const facilities = districtUsers.filter(u => u.role === 'Store Manager');

  const handleSubmit = async (e) => {
    e.preventDefault();

    let selectedUser;
    if (role === 'District Officer') {
      selectedUser = districtUsers.find(u => u.role === 'District Officer');
    } else {
      selectedUser = districtUsers.find(u => u.facility_id === parseInt(facilityId)) || facilities[0];
    }
    
    if (selectedUser) {
      try {
        const response = await api.login({ email: selectedUser.email, password });
        loginUser({
          ...selectedUser,
          district: selectedDistrict
        }, response.access_token);
      } catch (error) {
        alert("Login failed: " + error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      <div className="absolute top-4 left-4 z-20">
        <button onClick={onBack} className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 transition-colors bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-semibold text-sm">Change District</span>
        </button>
      </div>

      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex p-3 bg-blue-700 rounded-2xl shadow-xl shadow-blue-500/20 mb-4">
          <Pill className="w-8 h-8 text-white animate-bounce" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
          MedTrack Portal
        </h2>
        <p className="mt-2 text-sm text-gray-600 font-medium">
          {selectedDistrict} District Health Network
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="glass-card bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Select Your Role
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (e.target.value === 'Store Manager' && facilities.length > 0) {
                      setFacilityId(facilities[0].facility_id.toString());
                    }
                  }}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 appearance-none"
                >
                  <option value="District Officer">District Officer</option>
                  <option value="Store Manager">Medical Officer / Store Manager</option>
                </select>
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {role === 'Store Manager' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Select Facility
                </label>
                <div className="relative">
                  <select
                    required
                    value={facilityId}
                    onChange={(e) => setFacilityId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 appearance-none"
                  >
                    <option value="" disabled>Select your facility</option>
                    {facilities.map(f => (
                      <option key={f.id} value={f.facility_id}>{f.name} - {f.facility_name}</option>
                    ))}
                  </select>
                  <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors shadow-sm"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2"
            >
              <span>Secure Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}
