import React from 'react';
import { AlertTriangle, Phone, MapPin, User, Clock, CheckCircle } from 'lucide-react';

const EmergencyManagement = () => {
  const emergencies = [
    { id: 1, type: 'Medical Emergency', student: 'John Doe', location: 'Hostel A, Room 101', time: '10:30 AM', status: 'Active' },
    { id: 2, type: 'Fire Alert', student: 'Jane Smith', location: 'Hostel B, Kitchen', time: '09:15 AM', status: 'Resolved' },
    { id: 3, type: 'Security Issue', student: 'Robert Johnson', location: 'Main Gate', time: '11:45 AM', status: 'Active' },
    { id: 4, type: 'Infrastructure', student: 'Sarah Williams', location: 'Block C, 2nd Floor', time: '08:20 AM', status: 'In Progress' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Emergency Management</h1>
        <p className="text-gray-600">Monitor and respond to emergency situations</p>
      </div>

      {/* Emergency Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600">Active Emergencies</p>
              <p className="text-2xl font-bold mt-2">2</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600">In Progress</p>
              <p className="text-2xl font-bold mt-2">1</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600">Resolved Today</p>
              <p className="text-2xl font-bold mt-2">1</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Avg Response Time</p>
              <p className="text-2xl font-bold mt-2">12min</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Emergency List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {emergencies.map((emergency) => (
                <tr key={emergency.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-4 h-4 ${
                        emergency.status === 'Active' ? 'text-red-500' : 
                        emergency.status === 'In Progress' ? 'text-yellow-500' : 
                        'text-green-500'
                      }`} />
                      <span>{emergency.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span>{emergency.student}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{emergency.location}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{emergency.time}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      emergency.status === 'Active' ? 'bg-red-100 text-red-800' :
                      emergency.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {emergency.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                        <Phone className="w-4 h-4" />
                      </button>
                      <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
                        Respond
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmergencyManagement;