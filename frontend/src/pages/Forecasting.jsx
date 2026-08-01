import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { TrendingUp, ShoppingCart, AlertOctagon, CheckCircle2, RefreshCw, BarChart } from 'lucide-react';

export default function Forecasting() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getForecasting();
      setRecommendations(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-200 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>AI Predictive Demand Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Medicine Reorder & Consumption Forecasting
          </h1>
          <p className="text-gray-600 text-sm mt-0.5">
            Prevent over-purchasing and future expiry waste using historical 3-month consumption moving averages
          </p>
        </div>

        <button
          onClick={loadData}
          className="px-4 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-800 text-sm font-semibold border border-gray-300 transition-all flex items-center space-x-2 self-start md:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-blue-600" />
          <span>Recalculate Forecast</span>
        </button>
      </div>

      {/* Recommendations Table */}
      <div className="glass-card rounded-2xl border border-gray-200 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Suggested Next-Month Reorder Quantities</h3>
            <p className="text-xs text-gray-600">Target Buffer = 1.5 &times; Monthly Consumption</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th className="py-3 px-4">Facility</th>
                <th className="py-3 px-4">Medicine</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Avg. Monthly Used</th>
                <th className="py-3 px-4">Suggested Reorder Qty</th>
                <th className="py-3 px-4">Stock Urgency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recommendations.map((r, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-gray-900">
                    {r.facility_name}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-blue-700">
                    {r.medicine_name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-700">
                    <span className="px-2.5 py-1 rounded-full bg-gray-50 border border-gray-300">
                      {r.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-gray-900">
                    {r.current_stock} units
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-gray-700">
                    {r.average_monthly_consumption} units/mo
                  </td>
                  <td className="py-3.5 px-4 font-black text-blue-600 text-base">
                    {r.recommended_order_quantity > 0 ? (
                      <span className="inline-flex items-center space-x-1">
                        <ShoppingCart className="w-4 h-4 text-blue-600" />
                        <span>+{r.recommended_order_quantity}</span>
                      </span>
                    ) : (
                      <span className="text-gray-500 font-normal text-xs">No reorder needed</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {r.urgency === 'Critical Shortage' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-rose-500/30">
                        <AlertOctagon className="w-3.5 h-3.5" />
                        <span>Critical Shortage</span>
                      </span>
                    )}
                    {r.urgency === 'Low Stock' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 border border-amber-500/30">
                        <AlertOctagon className="w-3.5 h-3.5" />
                        <span>Low Stock</span>
                      </span>
                    )}
                    {r.urgency === 'Optimal' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-600/15 text-blue-700 border border-blue-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Optimal</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
