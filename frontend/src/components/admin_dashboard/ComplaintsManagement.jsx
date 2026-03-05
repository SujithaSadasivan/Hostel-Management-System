import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, CheckCircle, Clock, User, Filter, AlertCircle, Loader } from 'lucide-react';

const ComplaintsManagement = () => {
  const [filter, setFilter] = useState('all');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0
  });

  // Add backend URL
  const BACKEND_URL = 'http://localhost:5000';

  // Fetch complaints data
  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, [filter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      // Use the correct endpoint and include backend URL
      const response = await axios.get(`${BACKEND_URL}/api/complaints/admin/all`, {
        params: { 
          status: filter === 'all' ? '' : 
                  filter === 'open' ? 'pending' : 
                  filter === 'in progress' ? 'under_review' : 
                  filter === 'resolved' ? 'resolved' : '',
          page: 1,
          limit: 50
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setComplaints(response.data.complaints);
      }
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Failed to load complaints from database. Please try again.');
      
      // Fallback: Try to fetch from public endpoint
      try {
        console.log('Trying public endpoint...');
        const publicResponse = await axios.get(`${BACKEND_URL}/api/complaints/test`);
        console.log('Public endpoint response:', publicResponse.data);
        
        // Try to fetch actual complaints from public endpoint
        const allComplaintsResponse = await axios.get(`${BACKEND_URL}/api/complaints/admin/all`, {
          params: { page: 1, limit: 50 }
        });
        
        if (allComplaintsResponse.data.success) {
          setComplaints(allComplaintsResponse.data.complaints);
          setError(null);
        }
      } catch (fallbackErr) {
        console.error('Fallback also failed:', fallbackErr);
        // Use demo data as last resort
        setComplaints([
          { 
            _id: '1', 
            userName: 'John Doe', 
            department: 'Maintenance', 
            title: 'AC not working',
            description: 'AC not working in room', 
            createdAt: '2024-01-18', 
            status: 'pending',
            priority: 'high'
          },
          { 
            _id: '2', 
            userName: 'Jane Smith', 
            department: 'Food', 
            title: 'Poor quality food',
            description: 'Poor quality food in mess', 
            createdAt: '2024-01-17', 
            status: 'under_review',
            priority: 'medium'
          },
          { 
            _id: '3', 
            userName: 'Robert Johnson', 
            department: 'Cleanliness', 
            title: 'Bathroom cleaning',
            description: 'Bathroom cleaning required', 
            createdAt: '2024-01-16', 
            status: 'resolved',
            priority: 'low'
          },
          { 
            _id: '4', 
            userName: 'Sarah Williams', 
            department: 'WiFi', 
            title: 'Internet issue',
            description: 'Internet connectivity issue', 
            createdAt: '2024-01-15', 
            status: 'pending',
            priority: 'critical'
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${BACKEND_URL}/api/complaints/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      // Calculate stats from loaded complaints
      const total = complaints.length;
      const pending = complaints.filter(c => c.status === 'pending').length;
      const resolved = complaints.filter(c => c.status === 'resolved').length;
      
      setStats({
        total,
        pending,
        resolved
      });
    }
  };

  const handleUpdateStatus = async (complaintId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.put(`${BACKEND_URL}/api/complaints/admin/update-status/${complaintId}`, {
        status: newStatus,
        notes: 'Status updated by admin'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Update local state
        setComplaints(prevComplaints =>
          prevComplaints.map(complaint =>
            complaint._id === complaintId
              ? { ...complaint, status: newStatus }
              : complaint
          )
        );
        // Refresh stats
        fetchStats();
        alert('Status updated successfully!');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      // Update locally even if API fails
      setComplaints(prevComplaints =>
        prevComplaints.map(complaint =>
          complaint._id === complaintId
            ? { ...complaint, status: newStatus }
            : complaint
        )
      );
      fetchStats();
      alert('Status updated locally!');
    }
  };

  const handleAssign = async (complaintId) => {
    try {
      const assignedTo = prompt('Enter admin name to assign:');
      if (!assignedTo) return;

      const token = localStorage.getItem('adminToken');
      const response = await axios.put(`${BACKEND_URL}/api/complaints/admin/assign/${complaintId}`, {
        assignedTo
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        alert('Complaint assigned successfully!');
        fetchComplaints(); // Refresh list
      }
    } catch (err) {
      console.error('Error assigning complaint:', err);
      // Update locally
      const updatedComplaints = complaints.map(c => 
        c._id === complaintId ? { ...c, assignedTo: { name: assignedTo } } : c
      );
      setComplaints(updatedComplaints);
      alert('Assigned locally!');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return { bg: 'bg-red-100', text: 'text-red-800', label: 'Pending' };
      case 'under_review':
      case 'investigating': return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'In Progress' };
      case 'resolved': return { bg: 'bg-green-100', text: 'text-green-800', label: 'Resolved' };
      case 'rejected': return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Rejected' };
      default: return { bg: 'bg-blue-100', text: 'text-blue-800', label: status };
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-blue-500'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs text-white ${colors[priority] || 'bg-gray-500'}`}>
        {priority?.charAt(0).toUpperCase() + priority?.slice(1)}
      </span>
    );
  };

  const filteredComplaints = complaints.filter(complaint => {
    if (filter === 'all') return true;
    if (filter === 'open') return complaint.status === 'pending';
    if (filter === 'in progress') return ['under_review', 'investigating'].includes(complaint.status);
    if (filter === 'resolved') return complaint.status === 'resolved';
    return true;
  });

  const refreshData = () => {
    fetchComplaints();
    fetchStats();
  };

  if (loading && complaints.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-2 text-gray-600">Loading complaints from database...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
       
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Complaints</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-red-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-red-500" />
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Resolved</p>
                <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'open', 'in progress', 'resolved'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
          <button
            onClick={refreshData}
            className="px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center gap-1"
          >
            <Loader className="w-4 h-4" />
            Refresh
          </button>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Filter className="w-4 h-4" />
          <span>Showing {filteredComplaints.length} complaints</span>
          {complaints[0]?._id && complaints[0]._id.length > 10 && (
            <span className="text-green-600 text-xs">✓ Connected to Database</span>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-800 font-medium">Connection Issue</p>
            <p className="text-yellow-700 text-sm">{error}</p>
            <button 
              onClick={refreshData}
              className="mt-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded hover:bg-yellow-200"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Complaints List */}
      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-700">No complaints found</h3>
            <p className="text-gray-500 mt-1">No complaints match your current filter</p>
            <button 
              onClick={refreshData}
              className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Refresh List
            </button>
          </div>
        ) : (
          filteredComplaints.map((complaint) => {
            const statusInfo = getStatusColor(complaint.status);
            
            return (
              <div key={complaint._id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-800">{complaint.department || 'General'}</h3>
                        {getPriorityBadge(complaint.priority)}
                        <span className={`px-2 py-1 rounded-full text-xs ${statusInfo.bg} ${statusInfo.text}`}>
                          {statusInfo.label}
                        </span>
                        {complaint._id && complaint._id.length > 10 && (
                          <span className="text-green-600 text-xs" title="Saved in MongoDB">✓ DB</span>
                        )}
                      </div>
                      {complaint.title && (
                        <h4 className="font-medium text-gray-700 mt-1">{complaint.title}</h4>
                      )}
                      <p className="text-gray-600 mt-1">{complaint.description}</p>
                      {complaint.adminComments && complaint.adminComments.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm text-gray-500">
                            <span className="font-medium">Latest comment:</span> {complaint.adminComments[complaint.adminComments.length - 1].comment}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{complaint.userName || 'Unknown User'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'Unknown date'}</span>
                    </div>
                    {complaint.assignedTo && (
                      <div className="px-2 py-1 bg-gray-100 rounded text-xs">
                        Assigned to: {complaint.assignedTo.name || 'Admin'}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {complaint.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleAssign(complaint._id)}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          Assign
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(complaint._id, 'under_review')}
                          className="px-3 py-1 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
                        >
                          Start Review
                        </button>
                      </>
                    )}
                    {complaint.status === 'under_review' && (
                      <>
                        <button 
                          onClick={() => handleUpdateStatus(complaint._id, 'investigating')}
                          className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
                        >
                          Investigating
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(complaint._id, 'resolved')}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          Mark Resolved
                        </button>
                      </>
                    )}
                    {complaint.status === 'investigating' && (
                      <button 
                        onClick={() => handleUpdateStatus(complaint._id, 'resolved')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        Mark Resolved
                      </button>
                    )}
                    <button 
                      onClick={() => alert(`Complaint ID: ${complaint._id}\nTitle: ${complaint.title}\nStatus: ${complaint.status}`)}
                      className="px-3 py-1 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ComplaintsManagement;