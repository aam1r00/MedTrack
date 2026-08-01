import React from 'react';
import { X, ArrowRight, ShieldAlert, CheckCircle, XCircle, Clock, MapPin, Package } from 'lucide-react';
import ExpiryBadge from './ExpiryBadge';

export default function TransferModal({ isOpen, onClose, request, onAction }) {
  if (!isOpen || !request) return null;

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
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Redistribution Transfer Request</h3>
            <p className="text-xs text-gray-600">Request #{request.id} • Urgency Score: {request.priority_score}</p>
          </div>
        </div>

        {/* Route Details */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-5">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
            <span>SOURCE FACILITY (SURPLUS)</span>
            <span>DESTINATION FACILITY (DEMAND)</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-red-600" />
              <div>
                <div className="text-sm font-semibold text-gray-900">{request.source_facility_name}</div>
                <div className="text-[11px] text-gray-600">{request.source_facility_type}</div>
              </div>
            </div>

            <ArrowRight className="w-5 h-5 text-blue-700 animate-pulse" />

            <div className="flex items-center space-x-2 text-right">
              <div>
                <div className="text-sm font-semibold text-gray-900">{request.destination_facility_name}</div>
                <div className="text-[11px] text-gray-600">{request.destination_facility_type}</div>
              </div>
              <MapPin className="w-4 h-4 text-blue-700" />
            </div>
          </div>
        </div>

        {/* Medicine Batch Information */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
            <span className="text-gray-600">Medicine</span>
            <span className="font-semibold text-gray-900">{request.medicine_name} ({request.category})</span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
            <span className="text-gray-600">Batch Number</span>
            <span className="font-mono text-blue-700">{request.batch_no}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
            <span className="text-gray-600">Transfer Quantity</span>
            <span className="font-bold text-gray-900 text-base">{request.quantity} {request.unit || 'units'}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-200 text-sm items-center">
            <span className="text-gray-600">Expiry Status</span>
            <ExpiryBadge daysToExpiry={request.days_to_expiry} status="Near Expiry" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={() => { onAction(request.id, 'reject'); onClose(); }}
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-red-50 hover:bg-rose-500/20 text-red-600 border border-rose-500/20 transition-all flex items-center space-x-1.5"
          >
            <XCircle className="w-4 h-4" />
            <span>Reject Transfer</span>
          </button>

          {request.status === 'Pending' && (
            <button
              onClick={() => { onAction(request.id, 'approve'); onClose(); }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-600 hover:bg-amber-500 text-gray-900 shadow-lg shadow-amber-600/20 transition-all flex items-center space-x-1.5"
            >
              <Clock className="w-4 h-4" />
              <span>Approve Dispatch</span>
            </button>
          )}

          {(request.status === 'Pending' || request.status === 'Approved') && (
            <button
              onClick={() => { onAction(request.id, 'accept'); onClose(); }}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-600 text-gray-900 shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Accept & Complete Transfer</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
