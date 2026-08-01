import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ArrowLeftRight, Building2, Package } from 'lucide-react';

export default function ManualTransferModal({ isOpen, onClose, batch, network, onTransfer }) {
  const [destinationId, setDestinationId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && network.length > 0) {
      setDestinationId(network[0].facility_id.toString());
      setQuantity(Math.min(batch?.quantity || 1, 100));
    }
  }, [isOpen, network, batch]);

  if (!isOpen || !batch) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!destinationId || quantity <= 0) return;
    
    setSubmitting(true);
    await onTransfer({
      batch_id: batch.id,
      destination_facility_id: parseInt(destinationId),
      quantity: parseInt(quantity)
    });
    setSubmitting(false);
    onClose();
  };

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
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700">
            <ArrowLeftRight className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Manual Stock Transfer</h3>
            <p className="text-xs text-gray-600">Transfer inventory to another facility in the district</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
            <div className="text-xs text-gray-600 mb-1">Transferring Medicine</div>
            <div className="font-bold text-gray-900">{batch.medicine_name} ({batch.category})</div>
            <div className="text-sm font-mono text-blue-700 mt-1">Batch: {batch.batch_no}</div>
            <div className="text-xs font-semibold mt-1">
              Available to transfer: <span className="text-green-700">{batch.quantity} {batch.unit}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Destination Facility</label>
            <div className="relative">
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                required
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 appearance-none"
              >
                <option value="" disabled>Select destination...</option>
                {network.map((fac) => (
                  <option key={fac.facility_id} value={fac.facility_id}>
                    {fac.facility_name}
                  </option>
                ))}
              </select>
              <Building2 className="w-4 h-4 text-gray-600 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Transfer Quantity</label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max={batch.quantity}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
              <Package className="w-4 h-4 text-gray-600 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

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
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
            >
              <span>{submitting ? 'Transferring...' : 'Transfer Stock'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
