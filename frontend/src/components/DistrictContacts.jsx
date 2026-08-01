import React from 'react';
import { Phone, Mail, User, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CONTACTS = {
  "New Delhi": [
    { name: "Dr. Rajesh Sharma", role: "Store Manager", facility: "District Hospital New Delhi", phone: "+91 98765 43210", email: "manager.dh.nd@medtrack.gov.in" },
    { name: "Dr. Ananya Patil", role: "Store Manager", facility: "CHC Najafgarh", phone: "+91 98765 43211", email: "manager.chc.nd@medtrack.gov.in" },
    { name: "Ravi Kumar", role: "Store Manager", facility: "PHC Palam", phone: "+91 98765 43212", email: "manager.phc.nd@medtrack.gov.in" },
    { name: "Dr. Vikramaditya Singh", role: "District Officer", facility: "District Headquarters", phone: "+91 98765 43213", email: "officer.nd@medtrack.gov.in" }
  ],
  "Noida": [
    { name: "Anita Verma", role: "Store Manager", facility: "District Hospital Noida", phone: "+91 87654 32109", email: "manager.dh.noida@medtrack.gov.in" },
    { name: "Dr. Meera Das", role: "District Officer", facility: "District Headquarters", phone: "+91 87654 32108", email: "officer.noida@medtrack.gov.in" }
  ],
  "Aligarh": [
    { name: "Dr. Sameer Khan", role: "Store Manager", facility: "District Hospital Aligarh", phone: "+91 76543 21098", email: "manager.dh.aligarh@medtrack.gov.in" },
    { name: "Priyanka Singh", role: "District Officer", facility: "District Headquarters", phone: "+91 76543 21097", email: "officer.aligarh@medtrack.gov.in" }
  ]
};

export default function DistrictContacts({ district = "New Delhi" }) {
  const contacts = CONTACTS[district] || CONTACTS["New Delhi"];

  return (
    <div className="glass-card rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col h-[500px]">
      <div className="bg-blue-800 px-6 py-4 flex items-center space-x-3 text-white">
        <User className="w-5 h-5 text-blue-200" />
        <h3 className="text-lg font-bold">District Medical Officers</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4">
        {contacts.map((contact, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-gray-900">{contact.name}</h4>
                <div className="flex items-center space-x-1 text-xs text-blue-700 font-semibold mt-0.5">
                  <Building2 className="w-3 h-3" />
                  <span>{contact.facility}</span>
                </div>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {contact.role}
              </span>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                <a href={`tel:${contact.phone}`} className="hover:text-blue-600 font-medium transition-colors">
                  {contact.phone}
                </a>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${contact.email}`} className="hover:text-blue-600 font-medium transition-colors">
                  {contact.email}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
