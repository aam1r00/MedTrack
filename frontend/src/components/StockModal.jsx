import React, { useState } from 'react';
import { X, Plus, Calendar, Package, Layers } from 'lucide-react';

export default function StockModal({ isOpen, onClose, medicines, facilityId, onAdd }) {
  const [medicineId, setMedicineId] = useState(medicines[0]?.id || 1);
  const [batchNo, setBatchNo] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [expiryDate, setExpiryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (isOpen && medicines.length > 0) {
      setMedicineId(medicines[0].id);
    }
  }, [isOpen, medicines]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!batchNo || !expiryDate) return;

    setSubmitting(true);
    await onAdd({
      facility_id: facilityId || 1,
      medicine_id: Number(medicineId),
      batch_no: batchNo,
      quantity: Number(quantity),
      expiry_date: expiryDate
    });
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-gray-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 p-1 rounded-lg hover:bg-gray-50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Add Medicine Stock Batch</h3>
            <p className="text-xs text-gray-600">Register new batch arrival for facility</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Medicine Name</label>
            <select
              value={medicineId}
              onChange={(e) => setMedicineId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Batch Number</label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. AMX-2026-99"
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                required
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
              <Layers className="w-4 h-4 text-gray-600 absolute left-3 top-3" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Quantity</label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                />
                <Package className="w-4 h-4 text-gray-600 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Expiry Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                />
                <Calendar className="w-4 h-4 text-gray-600 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-600 text-gray-900 shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
            >
              {submitting ? 'Adding...' : 'Add Stock Batch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
