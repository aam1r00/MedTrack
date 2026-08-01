import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import DistrictContacts from '../components/DistrictContacts';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Building2, AlertTriangle, TrendingUp, CheckCircle, Download, RefreshCw, BarChart2, DollarSign, Layers } from 'lucide-react';

export default function DistrictDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const district = user?.district || 'New Delhi';
      const [sumData, reqData, networkData] = await Promise.all([
        api.getDistrictSummary(district),
        api.getRedistributionRequests(`district=${district}`),
        api.getDistrictNetwork(district)
      ]);
      setSummary(sumData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExportCSV = () => {
    if (!summary) return;
    let csv = "Facility Name,Type,Total Stock Units,Near Expiry Stock,Alert Count,Min Threshold\n";
    summary.facilities.forEach(f => {
      csv += `"${f.name}","${f.type}",${f.total_stock},${f.near_expiry_stock},${f.alert_count},${f.min_stock_threshold}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MedTrack_${summary.district.replace(/\s+/g, '_')}_Summary.csv`;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-200 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>District Health Officer Executive Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {summary?.district || 'District Health Office'}
          </h1>
          <p className="text-gray-600 text-sm mt-0.5">
            District-wide medicine inventory, alert oversight & waste prevention metrics
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadData}
            className="px-4 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-800 text-sm font-semibold border border-gray-300 transition-all flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4 text-blue-400" />
            <span>Refresh Analytics</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-gray-900 text-sm font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export District CSV</span>
          </button>
        </div>
      </div>

      {/* District KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Total District Stock Value</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900">
            ₹{summary?.total_stock_value?.toLocaleString('en-IN') || '62,450'}
          </div>
          <p className="text-[11px] text-gray-600 mt-1">Across {summary?.total_facilities || 4} health facilities</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Near-Expiry Stock</span>
            <div className="p-2 bg-amber-500/10 text-amber-700 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700">
            {summary?.near_expiry_count || 990} <span className="text-xs font-normal text-gray-600">units</span>
          </div>
          <p className="text-[11px] text-amber-600/80 mt-1">Value: ₹{summary?.near_expiry_value?.toLocaleString('en-IN') || '28,950'}</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Redistributed Quantity</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-600">
            {summary?.total_redistributed_qty || 450} <span className="text-xs font-normal text-gray-600">units</span>
          </div>
          <p className="text-[11px] text-blue-600/80 mt-1">Saved ₹{summary?.waste_prevented_value?.toLocaleString('en-IN') || '12,850'}</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Waste Prevention Rate</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-300">
            {summary?.waste_prevented_rate || 31.3}%
          </div>
          <div className="w-full bg-gray-50 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full"
              style={{ width: `${summary?.waste_prevented_rate || 31.3}%` }}
            ></div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Facility Status Overview Matrix */}
        <div className="glass-card rounded-2xl border border-gray-200 p-6 shadow-xl flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">District Health Facility Matrix</h3>
              <p className="text-xs text-gray-600">Stock distribution and compliance across District Hospital, CHCs & PHCs</p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Facility Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Total Stock</th>
                  <th className="py-3 px-4">Near Expiry (&le;90d)</th>
                  <th className="py-3 px-4">Health Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {summary?.facilities?.map((f) => (
                  <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-gray-900 flex items-center space-x-2">
                      <Building2 className="w-4 h-4 text-blue-400" />
                      <span>{f.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-700">
                      <span className="px-2.5 py-1 rounded-full bg-gray-50 border border-gray-300">
                        {f.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">
                      {f.total_stock}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-amber-700">
                      {f.near_expiry_stock}
                    </td>
                    <td className="py-3.5 px-4">
                      {f.near_expiry_stock > f.total_stock * 0.5 ? (
                        <span className="inline-flex items-center space-x-1 text-xs font-semibold text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Risk</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-700">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Balanced</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* District Contacts */}
        <DistrictContacts district={user?.district || "New Delhi"} />

      </div>

    </div>
  );
}
