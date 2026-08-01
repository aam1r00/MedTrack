import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ArrowLeftRight, Building2, Package, Search } from 'lucide-react';

export default function RequestModal({ isOpen, onClose, batch, network, onRequest }) {
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [availableSources, setAvailableSources] = useState([]);

  useEffect(() => {
    if (isOpen && batch && network.length > 0) {
      // Find all facilities in the network that have this medicine available to share
      // We consider it available if they have > 100 stock total, but for simplicity
      // we just show all active batches of this medicine from other facilities
      const sources = [];
      network.forEach(fac => {
        fac.available_stock.forEach(stk => {
          if (stk.medicine_id === batch.medicine_id) {
            sources.push({
              facility_id: fac.facility_id,
              facility_name: fac.facility_name,
              batch_id: stk.batch_id,
              batch_no: stk.batch_no,
              quantity: stk.quantity,
              days_to_expiry: stk.days_to_expiry
            });
          }
        });
      });
      setAvailableSources(sources);
      if (sources.length > 0) {
        setSelectedBatchId(sources[0].batch_id.toString());
      }
    }
  }, [isOpen, network, batch]);

  if (!isOpen || !batch) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBatchId || quantity <= 0) return;
    
    setSubmitting(true);
    await onRequest({
      batch_id: parseInt(selectedBatchId),
      quantity: parseInt(quantity)
    });
    setSubmitting(false);
    onClose();
  };

  const selectedSource = availableSources.find(s => s.batch_id.toString() === selectedBatchId);
  const maxRequestable = selectedSource ? Math.max(0, selectedSource.quantity - 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-gray-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 p-1 rounded-lg hover:bg-gray-50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Request Medicine Stock</h3>
            <p className="text-xs text-gray-600">Request stock from another facility due to low inventory</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
            <div className="text-xs text-gray-600 mb-1">Requesting Medicine</div>
            <div className="font-bold text-gray-900">{batch.medicine_name} ({batch.category})</div>
            <div className="text-xs font-semibold mt-1">
              Your Current Stock: <span className="text-red-700">{batch.quantity} {batch.unit}</span>
            </div>
          </div>

          {availableSources.length === 0 ? (
            <div className="text-sm text-amber-700 bg-amber-50 p-4 rounded-xl border border-amber-200">
              There is currently no available stock of this medicine in the district network.
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Source Facility</label>
                <div className="relative">
                  <select
                    value={selectedBatchId}
                    onChange={(e) => {
                      setSelectedBatchId(e.target.value);
                      setQuantity(1);
                    }}
                    required
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-500 appearance-none"
                  >
                    {availableSources.map((s) => (
                      <option key={s.batch_id} value={s.batch_id}>
                        {s.facility_name} - {s.quantity} units available
                      </option>
                    ))}
                  </select>
                  <Building2 className="w-4 h-4 text-gray-600 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Request Quantity</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max={maxRequestable > 0 ? maxRequestable : 1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    disabled={maxRequestable <= 0}
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                  />
                  <Package className="w-4 h-4 text-gray-600 absolute left-3 top-3 pointer-events-none" />
                </div>
                {maxRequestable <= 0 && (
                  <p className="text-xs text-red-600 mt-1">The selected facility cannot spare stock (must keep min 100).</p>
                )}
                {maxRequestable > 0 && (
                  <p className="text-xs text-gray-500 mt-1">Max you can request: {maxRequestable}</p>
                )}
              </div>
            </>
          )}

          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || availableSources.length === 0 || maxRequestable <= 0}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/30 transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{submitting ? 'Sending...' : 'Send Request'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
