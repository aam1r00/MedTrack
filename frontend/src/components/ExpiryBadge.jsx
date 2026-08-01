import React from 'react';
import { AlertTriangle, Clock, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export default function ExpiryBadge({ daysToExpiry, status }) {
  if (status === 'Expired' || daysToExpiry <= 0) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-rose-500/20">
        <XCircle className="w-3.5 h-3.5" />
        <span>Expired</span>
      </span>
    );
  }

  if (status === 'Transferred') {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-600 border border-gray-500/20">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Redistributed</span>
      </span>
    );
  }

  if (daysToExpiry <= 15) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-rose-500/30 animate-pulse">
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Urgent ({daysToExpiry}d)</span>
      </span>
    );
  }

  if (daysToExpiry <= 30) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 border border-amber-500/30">
        <AlertCircle className="w-3.5 h-3.5" />
        <span>Warning ({daysToExpiry}d)</span>
      </span>
    );
  }

  if (daysToExpiry <= 60) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
        <Clock className="w-3.5 h-3.5" />
        <span>Notice ({daysToExpiry}d)</span>
      </span>
    );
  }

  if (daysToExpiry <= 90) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
        <Clock className="w-3.5 h-3.5" />
        <span>Info ({daysToExpiry}d)</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
      <CheckCircle2 className="w-3.5 h-3.5" />
      <span>Active ({daysToExpiry}d)</span>
    </span>
  );
}
