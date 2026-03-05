import React from 'react';
import { Phone, AlertTriangle, Ambulance, Shield } from 'lucide-react';

const Emergency = () => {
  const emergencyContacts = [
    { name: 'Hostel Warden', number: '+91-9876543210', icon: Shield },
    { name: 'Ambulance', number: '102', icon: Ambulance },
    { name: 'Fire Station', number: '101', icon: AlertTriangle },
    { name: 'Police', number: '100', icon: Shield },
    { name: 'Medical Emergency', number: '108', icon: Ambulance },
    { name: 'Hostel Office', number: '+91-9876543211', icon: Phone },
  ];

  const handleEmergencyCall = (number) => {
    window.open(`tel:${number}`);
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Header - SMALLER */}
      <div className="bg-white border-b border-black p-2">
        <h2 className="text-base font-bold text-black flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          Emergency Contacts
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">Immediate help at your fingertips</p>
      </div>

      {/* Main Content - SMALLER */}
      <div className="p-2 flex-1 flex flex-col">
        
        {/* Emergency Contacts - SMALLER */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-semibold text-black">Emergency Contacts</h3>
            <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full">
              {emergencyContacts.length}
            </span>
          </div>
          
          {/* SMALLER cards */}
          <div className="grid grid-cols-2 gap-2 h-[calc(100%-30px)]">
            {emergencyContacts.map((contact, index) => {
              const Icon = contact.icon;
              return (
                <div
                  key={index}
                  className="border border-gray-300 rounded p-1.5 hover:bg-gray-50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="p-1 bg-gray-100 rounded">
                        <Icon className="w-3 h-3 text-gray-700" />
                      </div>
                      <div>
                        <p className="font-medium text-black text-xs">{contact.name}</p>
                        <p className="text-[11px] text-gray-600">{contact.number}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEmergencyCall(contact.number)}
                      className="flex-1 flex items-center justify-center gap-1 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                    >
                      <Phone className="w-2.5 h-2.5" />
                      Call
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(contact.number);
                        alert('Number copied!');
                      }}
                      className="px-1.5 py-1 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Note - SMALLER */}
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Stay calm and call appropriate contact
          </p>
        </div>
      </div>
    </div>
  );
};

export default Emergency;