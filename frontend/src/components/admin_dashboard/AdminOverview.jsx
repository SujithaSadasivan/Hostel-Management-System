import React from 'react';
import { Users, FileText, AlertTriangle, CreditCard } from 'lucide-react';

const AdminOverview = () => {
  const stats = [
    { label: 'Total Users', value: '1,250', icon: Users, color: 'bg-blue-500' },
    { label: 'Pending Leaves', value: '24', icon: FileText, color: 'bg-yellow-500' },
    { label: 'Active Complaints', value: '18', icon: AlertTriangle, color: 'bg-red-500' },
    { label: 'Total Revenue', value: '₹1.2L', icon: CreditCard, color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-6">
     

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {['New student registration', 'Leave request approved', 'Complaint resolved', 'Fee payment received']
            .map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700">{activity}</span>
                </div>
                <span className="text-sm text-gray-500">2 hours ago</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;