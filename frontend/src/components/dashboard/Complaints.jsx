import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Clock, CheckCircle, Trash2, Plus, XCircle, Loader, AlertCircle, Database, Save } from 'lucide-react';

const Complaints = () => {
  const [complaint, setComplaint] = useState({
    title: '',
    category: '',
    description: '',
    priority: 'medium'
  });
  const [complaints, setComplaints] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [savingTo, setSavingTo] = useState('local'); // 'local' or 'mongodb'

  // Backend URL - Change this if your backend runs on a different port
  const BACKEND_URL = 'http://localhost:5000';

  // Load complaints from localStorage on mount
  useEffect(() => {
    loadComplaints();
    checkBackendStatus();
  }, []);

  const loadComplaints = () => {
    try {
      const savedComplaints = localStorage.getItem('hostelComplaints');
      if (savedComplaints) {
        const parsedComplaints = JSON.parse(savedComplaints);
        setComplaints(parsedComplaints);
      }
    } catch (error) {
      console.error('Error loading complaints:', error);
    }
  };

  const checkBackendStatus = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/complaints/health`, {
        timeout: 3000
      });
      
      if (response.data.success) {
        setBackendStatus('connected');
        setSavingTo('mongodb');
        console.log('✅ Backend connected');
      }
    } catch (err) {
      setBackendStatus('disconnected');
      setSavingTo('local');
      console.log('⚠️ Backend disconnected');
    }
  };

  const saveToLocalStorage = (newComplaint) => {
    const updatedComplaints = [newComplaint, ...complaints];
    setComplaints(updatedComplaints);
    localStorage.setItem('hostelComplaints', JSON.stringify(updatedComplaints));
  };

  const saveToMongoDB = async (complaintData) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/complaints`, complaintData, {
        headers: { 
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });

      if (response.data.success) {
        return {
          success: true,
          complaintId: response.data.complaintId || response.data._id,
          data: response.data.complaint || response.data
        };
      }
      return { success: false, error: 'Invalid response from server' };
    } catch (err) {
      return { 
        success: false, 
        error: err.message,
        status: err.response?.status,
        data: err.response?.data 
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!complaint.title.trim() || !complaint.category || !complaint.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }
    
    try {
      setSubmitting(true);
      setError(null);
      
      // Get user data from localStorage
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      
      // Prepare complaint data
      const complaintData = {
        title: complaint.title.trim(),
        department: complaint.category,
        description: complaint.description.trim(),
        priority: complaint.priority,
        location: 'Hostel',
        userId: userData.id || `user-${Date.now()}`,
        userName: userData.name || 'You',
        userEmail: userData.email || 'user@example.com'
      };

      let result = null;
      let savedComplaint = null;
      
      // Try to save to MongoDB if backend is connected
      if (backendStatus === 'connected' && savingTo === 'mongodb') {
        console.log('Attempting to save to MongoDB...');
        result = await saveToMongoDB(complaintData);
        
        if (result.success) {
          // MongoDB save successful
          savedComplaint = {
            _id: result.complaintId,
            id: result.complaintId,
            title: complaint.title,
            category: complaint.category,
            description: complaint.description,
            priority: complaint.priority,
            createdAt: new Date().toISOString(),
            date: new Date().toISOString(),
            status: 'pending',
            updatedAt: new Date().toISOString(),
            userName: userData.name || 'You',
            userEmail: userData.email || '',
            department: complaint.category,
            savedIn: 'mongodb'
          };
          
          saveToLocalStorage(savedComplaint);
          
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
          setComplaint({ title: '', category: '', description: '', priority: 'medium' });
          
          alert(`✅ Complaint saved to MongoDB! ID: ${savedComplaint._id}`);
          return;
        } else {
          console.error('MongoDB save failed:', result.error);
          // Fall back to localStorage
          setSavingTo('local');
        }
      }
      
      // Save to localStorage (fallback or primary)
      savedComplaint = {
        id: Date.now(),
        title: complaint.title,
        category: complaint.category,
        description: complaint.description,
        priority: complaint.priority,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        updatedAt: new Date().toISOString(),
        userName: userData.name || 'You',
        userEmail: userData.email || '',
        savedIn: 'local'
      };
      
      saveToLocalStorage(savedComplaint);
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      setComplaint({ title: '', category: '', description: '', priority: 'medium' });
      
      alert(savingTo === 'mongodb' 
        ? '📝 Saved locally (MongoDB connection failed)' 
        : '✅ Complaint saved successfully!');
      
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      setError('Error submitting complaint: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComplaint = (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      const updatedComplaints = complaints.filter(c => c.id !== id && c._id !== id);
      setComplaints(updatedComplaints);
      localStorage.setItem('hostelComplaints', JSON.stringify(updatedComplaints));
      alert('Complaint deleted successfully!');
    }
  };

  const cancelComplaint = (id) => {
    if (window.confirm('Are you sure you want to cancel this pending complaint?')) {
      const updatedComplaints = complaints.map(c => 
        (c.id === id || c._id === id) ? { ...c, status: 'cancelled', updatedAt: new Date().toISOString() } : c
      );
      setComplaints(updatedComplaints);
      localStorage.setItem('hostelComplaints', JSON.stringify(updatedComplaints));
      alert('Complaint cancelled!');
    }
  };

  const viewComplaintDetails = (comp) => {
    setSelectedComplaint(comp);
    setShowDetailsModal(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'under_review':
      case 'investigating':
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch(status?.toLowerCase()) {
      case 'resolved': return 'Resolved';
      case 'under_review': return 'Under Review';
      case 'investigating': return 'Investigating';
      case 'in-progress': return 'In Progress';
      case 'pending': return 'Pending';
      case 'cancelled': return 'Cancelled';
      case 'rejected': return 'Rejected';
      default: return status || 'Unknown';
    }
  };

  const getPriorityIcon = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'high':
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'low': return <AlertTriangle className="w-4 h-4 text-green-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getPriorityText = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'high':
      case 'critical': return 'High Priority';
      case 'medium': return 'Medium Priority';
      case 'low': return 'Low Priority';
      default: return 'Unknown Priority';
    }
  };

  const refreshBackendStatus = () => {
    checkBackendStatus();
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Status Bar */}
      <div className="mb-3 p-2 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 ${backendStatus === 'connected' ? 'text-green-600' : 'text-yellow-600'}`}>
              {backendStatus === 'connected' ? (
                <>
                  <Database className="w-4 h-4" />
                  
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span className="text-sm font-medium">Local Storage</span>
                  <span className="text-xs px-1.5 py-0.5 bg-yellow-100 text-yellow-800 rounded">Offline</span>
                </>
              )}
            </div>
            <button
              onClick={refreshBackendStatus}
              className="text-xs text-blue-600 hover:text-blue-800"
            >
              Refresh Status
            </button>
          </div>
          <div className="text-sm text-gray-600">
            {complaints.length} complaints stored
          </div>
        </div>
      </div>

      {/* Success Indicator */}
      {showSuccess && (
        <div className="mb-2 p-1.5 bg-green-50 border border-green-200 rounded flex items-center gap-1.5 animate-fadeIn">
          <CheckCircle className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs text-green-700 font-medium">Complaint submitted successfully!</span>
        </div>
      )}

      {/* Error Indicator */}
      {error && (
        <div className="mb-2 p-1.5 bg-red-50 border border-red-200 rounded flex items-center gap-1.5 animate-fadeIn">
          <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          <span className="text-xs text-red-700 font-medium">{error}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-3">
        <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Complaints & Issues
        </h2>
        <p className="text-sm text-gray-600">Report hostel issues and track their status</p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[500px]">
        {/* Left Column - New Complaint Form */}
        <div className="bg-white border border-gray-300 rounded-lg p-4 flex flex-col">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Register New Complaint
            </h3>
            <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs ${savingTo === 'mongodb' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
              {savingTo === 'mongodb' ? (
                <>
                  <Database className="w-3 h-3" />
                  Saving to MongoDB
                </>
              ) : (
                <>
                  <Save className="w-3 h-3" />
                  Saving Locally
                </>
              )}
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4 flex-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief title of the issue"
                value={complaint.title}
                onChange={(e) => setComplaint({...complaint, title: e.target.value})}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
  required
  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  value={complaint.category}
  onChange={(e) => setComplaint({...complaint, category: e.target.value})}
  disabled={submitting}
>
  <option value="">Select Category</option>
  <option value="hostel">Hostel</option>
  <option value="electrical">Electrical</option>
  <option value="plumbing">Plumbing</option>
  <option value="furniture">Furniture</option>
  <option value="cleaning">Cleaning</option>
  <option value="facilities">Facilities</option>
  <option value="security">Security</option>
  <option value="academic">Academic</option>
  <option value="administration">Administration</option>
  <option value="finance">Finance</option>
  <option value="library">Library</option>
  <option value="internet">Internet/WiFi</option>
  <option value="other">Other</option>
</select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                required
                placeholder="Describe the issue in detail..."
                className="w-full h-40 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                value={complaint.description}
                onChange={(e) => setComplaint({...complaint, description: e.target.value})}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <div className="flex gap-4">
                {['low', 'medium', 'high'].map(level => (
                  <label key={level} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="priority"
                      value={level}
                      checked={complaint.priority === level}
                      onChange={(e) => setComplaint({...complaint, priority: e.target.value})}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      disabled={submitting}
                    />
                    <span className="ml-2 text-sm capitalize">{level} priority</span>
                  </label>
                ))}
              </div>
            </div>
          </form>

          {/* Submit Button */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  {savingTo === 'mongodb' ? 'Saving to Database...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Submit Complaint
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column - Complaint History */}
        <div className="bg-white border border-gray-300 rounded-lg p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Your Complaints</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                {complaints.length} total
              </span>
              <button 
                onClick={loadComplaints}
                className="text-sm text-gray-600 hover:text-gray-800"
                title="Reload complaints"
              >
                ↻
              </button>
            </div>
          </div>

          {/* Complaint List */}
          <div className="flex-1 overflow-y-auto pr-2">
            {complaints.length > 0 ? (
              <div className="space-y-3">
                {complaints.map((comp) => (
                  <div key={comp._id || comp.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 hover:bg-gray-100 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-start gap-2">
                        {getPriorityIcon(comp.priority)}
                        <div>
                          <p className="text-sm font-medium text-gray-800 line-clamp-1">{comp.title}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-gray-200 text-gray-800 text-xs font-medium rounded">
                            {comp.category || comp.department}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(comp.status)}`}>
                          {getStatusText(comp.status)}
                        </span>
                        <button
                          onClick={() => deleteComplaint(comp._id || comp.id)}
                          className="text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete complaint"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {comp.description}
                    </p>
                    
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(comp.createdAt || comp.date)}
                        </div>
                        {comp._id && (
                          <span className="px-1.5 py-0.5 bg-green-100 text-green-800 rounded text-xs" title="Saved in MongoDB">
                            
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => viewComplaintDetails(comp)}
                          className="px-2 py-1 text-blue-600 hover:bg-blue-50 rounded text-xs font-medium"
                        >
                          View Details
                        </button>
                        {(comp.status === 'pending' || comp.status === 'Pending') && (
                          <button 
                            onClick={() => cancelComplaint(comp._id || comp.id)}
                            className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-medium"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 p-6">
                <AlertTriangle className="w-12 h-12 mb-3" />
                <p className="text-base font-medium text-gray-500 mb-1">No complaints yet</p>
                <p className="text-sm text-gray-400 text-center">Submit your first complaint using the form</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Complaint Details Modal */}
      {showDetailsModal && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">Complaint Details</h3>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getPriorityIcon(selectedComplaint.priority)}
                  <div>
                    <p className="font-semibold text-gray-800">{selectedComplaint.title}</p>
                    <p className="text-sm text-gray-600">{getPriorityText(selectedComplaint.priority)}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedComplaint.status)}`}>
                  {getStatusText(selectedComplaint.status)}
                </span>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Category</p>
                <p className="text-sm text-gray-800 bg-gray-100 px-3 py-2 rounded">
                  {selectedComplaint.category || selectedComplaint.department}
                </p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-800 bg-gray-50 px-3 py-2 rounded whitespace-pre-wrap">
                  {selectedComplaint.description}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-700 mb-1">Submitted By</p>
                  <p className="text-gray-800">{selectedComplaint.userName || 'You'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">Submitted On</p>
                  <p className="text-gray-800">{formatDate(selectedComplaint.createdAt || selectedComplaint.date)}</p>
                </div>
              </div>
              
              {selectedComplaint._id && (
                <div className="bg-green-50 border border-green-200 p-3 rounded">
                  <p className="text-sm font-medium text-green-800 flex items-center gap-1">
                    <Database className="w-4 h-4" />
                    Saved in MongoDB
                  </p>
                  <p className="text-xs text-green-700 mt-1">ID: {selectedComplaint._id}</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
              {(selectedComplaint.status === 'pending' || selectedComplaint.status === 'Pending') && (
                <button
                  onClick={() => {
                    cancelComplaint(selectedComplaint._id || selectedComplaint.id);
                    setShowDetailsModal(false);
                  }}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700"
                >
                  Cancel Complaint
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Complaints;