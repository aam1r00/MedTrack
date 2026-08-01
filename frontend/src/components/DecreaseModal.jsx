import React, { useState } from 'react';
import { X, MinusCircle } from 'lucide-react';

export default function DecreaseModal({ isOpen, onClose, batch, onDecrease }) {
  const [quantity, setQuantity] = useState('');

  if (!isOpen || !batch) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (quantity && !isNaN(quantity) && parseInt(quantity) > 0) {
      onDecrease(batch.id, parseInt(quantity));
      setQuantity('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
              <MinusCircle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Record Consumption</h3>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-4">
            <p className="text-sm font-semibold text-gray-900">{batch.medicine_name}</p>
            <div className="flex justify-between mt-1 text-xs text-gray-600">
              <span>Batch: <span className="font-mono font-bold">{batch.batch_no}</span></span>
              <span>Available: <span className="font-bold text-blue-700">{batch.quantity} {batch.unit}</span></span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Quantity Dispensed / Consumed
            </label>
            <input
              type="number"
              required
              min="1"
              max={batch.quantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-bold"
              placeholder={`Max: ${batch.quantity}`}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all"
            >
              Update Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
