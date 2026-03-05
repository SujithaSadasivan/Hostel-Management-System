import React, { useState } from 'react';
import { CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';

const LeaveManagement = () => {
  const [activeTab, setActiveTab] = useState('pending');

  const leaves = [
    { id: 1, student: 'John Doe', type: 'Medical Leave', from: '2024-01-20', to: '2024-01-22', status: 'Pending' },
    { id: 2, student: 'Jane Smith', type: 'Personal Leave', from: '2024-01-18', to: '2024-01-19', status: 'Approved' },
    { id: 3, student: 'Robert Johnson', type: 'Emergency Leave', from: '2024-01-15', to: '2024-01-16', status: 'Rejected' },
    { id: 4, student: 'Sarah Williams', type: 'Vacation', from: '2024-01-25', to: '2024-01-27', status: 'Pending' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Leave Management</h1>
        <p className="text-gray-600">Approve or reject leave requests</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {['pending', 'approved', 'rejected', 'all'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium text-sm capitalize ${
              activeTab === tab
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab} ({tab === 'all' ? leaves.length : leaves.filter(l => l.status.toLowerCase() === tab).length})
          </button>
        ))}
      </div>

      {/* Leave Requests */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leaves
          .filter(leave => activeTab === 'all' || leave.status.toLowerCase() === activeTab)
          .map((leave) => (
            <div key={leave.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">{leave.student}</h3>
                  <p className="text-sm text-gray-500">{leave.type}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  leave.status === 'Approved' ? 'bg-green-100 text-green-800' :
                  leave.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {leave.status}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {leave.from} to {leave.to}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">3 days</span>
                </div>
              </div>

              {leave.status === 'Pending' && (
                <div className="flex gap-2 mt-4">
                  <button className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700">
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default LeaveManagement;