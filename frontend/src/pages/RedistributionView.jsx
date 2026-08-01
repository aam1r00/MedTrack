import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ExpiryBadge from '../components/ExpiryBadge';
import TransferModal from '../components/TransferModal';
import { ArrowLeftRight, RefreshCw, MapPin, ArrowRight, CheckCircle2, Clock, XCircle, Zap, ShieldAlert } from 'lucide-react';

export default function RedistributionView() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await api.getRedistributionRequests();
      setRequests(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleTriggerMatching = async () => {
    await api.triggerMatching();
    loadRequests();
  };

  const handleAction = async (reqId, action) => {
    await api.updateRequestStatus(reqId, action);
    loadRequests();
  };

  const filteredRequests = requests.filter(r => filterStatus === 'All' || r.status === filterStatus);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-200 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4" />
            <span>Inter-Facility Matching Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Medicine Redistribution Grid
          </h1>
          <p className="text-gray-600 text-sm mt-0.5">
            Auto-generated transfer suggestions matching surplus near-expiry stock with nearby facilities facing shortages
          </p>
        </div>

        <button
          onClick={handleTriggerMatching}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-600 hover:from-blue-500 hover:to-blue-500 text-gray-900 text-sm font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2 self-start md:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Execute Auto-Match Algorithm</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 mb-6">
        {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterStatus === status
                ? 'bg-blue-100 text-blue-600 border border-blue-500/40'
                : 'bg-gray-50/80 text-gray-600 border border-gray-300 hover:text-gray-900'
            }`}
          >
            {status} ({status === 'All' ? requests.length : requests.filter(r => r.status === status).length})
          </button>
        ))}
      </div>

      {/* Redistribution Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredRequests.map((req) => (
          <div
            key={req.id}
            className="glass-card glass-card-hover rounded-2xl p-6 border border-gray-200 flex flex-col justify-between"
          >
            <div>
              {/* Header Info */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-50 text-gray-700 border border-gray-300">
                  Priority Score: {req.priority_score}
                </span>

                {req.status === 'Pending' && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 border border-amber-500/20">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending Approval</span>
                  </span>
                )}
                {req.status === 'Approved' && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-600 border border-cyan-500/20">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Approved & Dispatched</span>
                  </span>
                )}
                {req.status === 'Completed' && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </span>
                )}
                {req.status === 'Rejected' && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-rose-500/20">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rejected</span>
                  </span>
                )}
              </div>

              {/* Source -> Destination Map Route */}
              <div className="bg-gray-50 border border-gray-300/50 rounded-xl p-3.5 mb-4">
                <div className="flex items-center justify-between text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-2">
                  <span>SOURCE (SURPLUS)</span>
                  <span>DESTINATION (DEMAND)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-gray-900">{req.source_facility_name}</div>
                    <div className="text-[11px] text-gray-600">{req.source_facility_type}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-blue-700 animate-pulse" />
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">{req.destination_facility_name}</div>
                    <div className="text-[11px] text-gray-600">{req.destination_facility_type}</div>
                  </div>
                </div>
              </div>

              {/* Medicine & Quantity */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm font-bold text-gray-900">{req.medicine_name}</div>
                  <div className="text-xs text-gray-600">Batch: <span className="font-mono text-blue-700">{req.batch_no}</span></div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-gray-900">{req.quantity} {req.unit || 'units'}</div>
                  <ExpiryBadge daysToExpiry={req.days_to_expiry} status="Near Expiry" />
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
              <span className="text-[11px] text-gray-600">Request #{req.id}</span>
              <button
                onClick={() => {
                  setSelectedRequest(req);
                  setIsModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-300 transition-all"
              >
                Inspect & Manage
              </button>
            </div>
          </div>
        ))}
      </div>

      <TransferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        request={selectedRequest}
        onAction={handleAction}
      />

    </div>
  );
}
