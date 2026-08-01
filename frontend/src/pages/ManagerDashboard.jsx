import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ExpiryBadge from '../components/ExpiryBadge';
import StockModal from '../components/StockModal';
import TransferModal from '../components/TransferModal';
import ManualTransferModal from '../components/ManualTransferModal';
import RequestModal from '../components/RequestModal';
import DistrictContacts from '../components/DistrictContacts';
import DecreaseModal from '../components/DecreaseModal';
import { Plus, Search, Filter, RefreshCw, AlertTriangle, ArrowLeftRight, CheckCircle2, Building2, Layers, ShieldAlert, Users, MinusCircle } from 'lucide-react';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [districtNetwork, setDistrictNetwork] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isManualTransferModalOpen, setIsManualTransferModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isDecreaseModalOpen, setIsDecreaseModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const facId = user?.facility_id || 1;
      const [batchData, medData, alertData, reqData, networkData] = await Promise.all([
        api.getBatches(`facility_id=${facId}`),
        api.getMedicines(),
        api.getExpiryAlerts(facId),
        api.getRedistributionRequests(`facility_id=${facId}`),
        api.getDistrictNetwork(user?.district || "New Delhi")
      ]);
      setBatches(batchData || []);
      setMedicines(medData || []);
      setAlerts(alertData || []);
      setRequests(reqData || []);
      setDistrictNetwork(networkData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleAddBatch = async (batchData) => {
    await api.addBatch(batchData);
    loadData();
  };

  const handleDecreaseStock = async (batchId, quantity) => {
    try {
      await api.decreaseBatch(batchId, quantity);
      setIsDecreaseModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
      alert('Failed to decrease stock: ' + e.message);
    }
  };

  const handleTransferAction = async (reqId, action) => {
    await api.updateRequestStatus(reqId, action);
    loadData();
  };

  const handleManualTransfer = async (transferData) => {
    try {
      await api.manualTransfer(transferData);
      loadData();
    } catch (e) {
      console.error(e);
      alert('Manual transfer failed: ' + e.message);
    }
  };

  const handleCreateRequest = async (requestData) => {
    try {
      await api.createRequest({
        ...requestData,
        destination_facility_id: user?.facility_id || 1
      });
      loadData();
    } catch (e) {
      console.error(e);
      alert('Failed to create request: ' + e.message);
    }
  };

  const handleTriggerScan = async () => {
    await api.triggerMatching();
    loadData();
  };

  // Filtered inventory
  const filteredBatches = batches.filter(b => {
    const matchesSearch = b.medicine_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.batch_no?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || b.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = ['All', ...new Set(medicines.map(m => m.category))];
  const urgentCount = batches.filter(b => b.days_to_expiry <= 30 && b.status !== 'Expired').length;
  // Requests where THIS facility is the source, and someone else is requesting from us
  const pendingRequests = requests.filter(r => (r.status === 'Pending' || r.status === 'Approved') && r.source_facility_id === user?.facility_id);
  
  // Calculate total stock per medicine to determine low stock status
  const medicineTotals = {};
  batches.filter(b => b.status !== 'Expired').forEach(b => {
    medicineTotals[b.medicine_id] = (medicineTotals[b.medicine_id] || 0) + b.quantity;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-200 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Facility Store Manager Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {user?.facility_name || (user?.district ? `${user.district} District Headquarters` : 'Loading...')}
          </h1>
          <p className="text-gray-600 text-sm mt-0.5">
            Real-time batch tracking & active expiry alert monitor
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleTriggerScan}
            className="px-4 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-800 text-sm font-semibold border border-gray-300 transition-all flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4 text-blue-700" />
            <span>Run Expiry Matcher</span>
          </button>

          <button
            onClick={() => setIsStockModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-gray-900 text-sm font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock Batch</span>
          </button>
        </div>
      </div>

      {/* Alert Banner for Urgent Action */}
      {urgentCount > 0 && (
        <div className="mb-8 bg-gradient-to-r from-amber-500/15 via-rose-500/15 to-transparent border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/20 text-amber-700 rounded-xl">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-800">
                {urgentCount} Batches Require Urgent Attention (&le; 30 Days Expiry)
              </h4>
              <p className="text-xs text-gray-600">
                Automatic inter-facility matching has identified recipient centers to prevent pharmaceutical waste.
              </p>
            </div>
          </div>
          {pendingRequests.length > 0 && (
            <button
              onClick={() => {
                setSelectedRequest(pendingRequests[0]);
                setIsTransferModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-bold bg-amber-500 text-gray-900 rounded-xl hover:bg-amber-400 transition-all shadow-md shrink-0"
            >
              Review Transfer ({pendingRequests.length})
            </button>
          )}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Total Active Stock</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900">
            {batches.filter(b => b.status !== 'Expired').reduce((acc, b) => acc + b.quantity, 0)} <span className="text-xs font-normal text-gray-600">units</span>
          </div>
          <p className="text-[11px] text-gray-600 mt-1">{batches.length} unique registered batches</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Near-Expiry Alerts</span>
            <div className="p-2 bg-amber-500/10 text-amber-700 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700">
            {urgentCount} <span className="text-xs font-normal text-gray-600">batches</span>
          </div>
          <p className="text-[11px] text-amber-600/80 mt-1">Expiring within 30 days</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Pending Transfers</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-600">
            {pendingRequests.length} <span className="text-xs font-normal text-gray-600">requests</span>
          </div>
          <p className="text-[11px] text-gray-600 mt-1">Awaiting approval or receipt</p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Redistributed Stock</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-600">
            {requests.filter(r => r.status === 'Completed').reduce((acc, r) => acc + r.quantity, 0)} <span className="text-xs font-normal text-gray-600">units</span>
          </div>
          <p className="text-[11px] text-gray-600 mt-1">Prevented from pharmaceutical waste</p>
        </div>
      </div>

      {/* Stock Inventory Section */}
      <div className="glass-card rounded-2xl border border-gray-200 p-6 shadow-xl">
        
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Facility Stock Inventory</h3>
            <p className="text-xs text-gray-600">Live batch monitoring & expiry dates</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search medicine or batch..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500 w-48 sm:w-60"
              />
              <Search className="w-3.5 h-3.5 text-gray-600 absolute left-3 top-2.5" />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-3.5 h-3.5 text-gray-600" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-gray-50 border border-gray-300 text-gray-900 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th className="py-3 px-4">Medicine</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Batch No</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Expiry Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-600 text-sm">
                    No matching stock batches found.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-gray-900">
                      {b.medicine_name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-700">
                      <span className="px-2 py-0.5 rounded-full bg-gray-50 text-gray-700 border border-gray-300">
                        {b.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-blue-700">
                      {b.batch_no}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">
                      {b.quantity} <span className="text-[11px] font-normal text-gray-600">{b.unit}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-700">
                      {b.expiry_date}
                    </td>
                    <td className="py-3.5 px-4">
                      <ExpiryBadge daysToExpiry={b.days_to_expiry} status={b.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {b.quantity > 0 && b.status !== 'Expired' && (
                          <button
                            onClick={() => {
                              setSelectedBatch(b);
                              setIsDecreaseModalOpen(true);
                            }}
                            className="px-3 py-1 text-xs font-semibold bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg transition-all flex items-center space-x-1"
                            title="Record Consumption"
                          >
                            <MinusCircle className="w-3.5 h-3.5" />
                            <span>Consume</span>
                          </button>
                        )}
                        {b.status !== 'Expired' && (
                          (medicineTotals[b.medicine_id] || 0) < 300 ? (
                            <button
                              onClick={() => {
                                setSelectedBatch(b);
                                setIsRequestModalOpen(true);
                              }}
                              className="px-3 py-1 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 rounded-lg transition-all"
                            >
                              Request
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedBatch(b);
                                setIsManualTransferModalOpen(true);
                              }}
                              className="px-3 py-1 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-300 rounded-lg transition-all"
                            >
                              Transfer
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* District Network & Communication Section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* District Network Shortages */}
        <div className="glass-card rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col h-[500px]">
          <div className="bg-emerald-700 px-6 py-4 flex items-center space-x-3 text-white">
            <Users className="w-5 h-5 text-emerald-200" />
            <h3 className="text-lg font-bold">District Network Requirements</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
            {districtNetwork.filter(fac => fac.facility_id !== user?.facility_id).map(fac => (
              <div key={fac.facility_id} className="mb-6 last:mb-0 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center space-x-2 mb-3">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <h4 className="font-bold text-gray-900">{fac.facility_name}</h4>
                </div>
                {fac.shortages && fac.shortages.length > 0 ? (
                  <div className="space-y-2">
                    {fac.shortages.map((s, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                        <div>
                          <span className="text-xs font-bold text-gray-900">{s.medicine_name}</span>
                          <span className="ml-2 text-[10px] text-red-600 font-medium px-2 py-0.5 bg-red-100 rounded-full">{s.urgency}</span>
                        </div>
                        <span className="text-xs font-bold text-red-700">Needs: {s.deficit}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 font-medium">Stock levels are optimal.</p>
                )}
              </div>
            ))}
            {districtNetwork.length <= 1 && (
              <div className="text-center text-gray-500 text-sm mt-10">No other facilities in network.</div>
            )}
          </div>
        </div>

        {/* Communication Board Replaced with Contacts */}
        <DistrictContacts district={user?.district || "New Delhi"} />

      </div>

      {/* Modals */}
      <StockModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        medicines={medicines}
        facilityId={user?.facility_id || 1}
        onAdd={handleAddBatch}
      />

      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        request={selectedRequest}
        onAction={handleTransferAction}
      />

      <ManualTransferModal
        isOpen={isManualTransferModalOpen}
        onClose={() => setIsManualTransferModalOpen(false)}
        batch={selectedBatch}
        network={districtNetwork.filter(f => f.facility_id !== user?.facility_id)}
        onTransfer={handleManualTransfer}
      />

      <RequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        batch={selectedBatch}
        network={districtNetwork.filter(f => f.facility_id !== user?.facility_id)}
        onRequest={handleCreateRequest}
      />

      <DecreaseModal
        isOpen={isDecreaseModalOpen}
        onClose={() => setIsDecreaseModalOpen(false)}
        batch={selectedBatch}
        onDecrease={handleDecreaseStock}
      />

    </div>
  );
}
