import React, { useState, useEffect } from 'react';
import { 
  Star, MessageSquare, Filter, Search, CheckCircle, AlertCircle, 
  Loader2, Mail, Clock, User, RefreshCw, Download, Send, X 
} from 'lucide-react';
import axios from 'axios';

const FeedbackAdmin = () => {
  // State Management
  const [ratingFilter, setRatingFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    averageRating: 0,
    totalCount: 0,
    pending: 0,
    resolved: 0
  });
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(true); // Changed to true by default

  // API Configuration
  const API_URL = 'http://localhost:5000/api';
  const token = localStorage.getItem('token');

  // Fetch all feedbacks from backend
  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(
        `${API_URL}/feedback/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        const feedbacksData = response.data.feedbacks || [];
        setFeedbacks(feedbacksData);
        calculateStats(feedbacksData);
      } else {
        throw new Error(response.data.message || 'Failed to fetch feedbacks');
      }
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
      setError('Failed to load feedback data. Please try again.');
      // Fallback to sample data if API fails
      setFeedbacks(getSampleFeedbacks());
      calculateStats(getSampleFeedbacks());
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const calculateStats = (data) => {
    if (!data || data.length === 0) {
      setStats({
        averageRating: 0,
        totalCount: 0,
        pending: 0,
        resolved: 0
      });
      return;
    }

    // Calculate average rating
    const totalRating = data.reduce((sum, fb) => sum + fb.rating, 0);
    const averageRating = data.length > 0 ? (totalRating / data.length).toFixed(1) : 0;

    // Calculate counts
    const pending = data.filter(fb => fb.status === 'pending').length;
    const resolved = data.filter(fb => fb.status === 'resolved').length;

    setStats({
      averageRating,
      totalCount: data.length,
      pending,
      resolved
    });
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...feedbacks];

    // Apply rating filter
    if (ratingFilter !== 'all') {
      filtered = filtered.filter(fb => fb.rating === parseInt(ratingFilter));
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(fb => fb.status === statusFilter);
    }

    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(fb => fb.category === categoryFilter);
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(fb => 
        fb.message?.toLowerCase().includes(term) ||
        fb.userName?.toLowerCase().includes(term) ||
        fb.category?.toLowerCase().includes(term) ||
        fb.userEmail?.toLowerCase().includes(term)
      );
    }

    // Sort by latest first
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    setFilteredFeedbacks(filtered);
  }, [feedbacks, ratingFilter, statusFilter, categoryFilter, searchTerm]);

  // Initial fetch
  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // Handle feedback actions
  const updateFeedbackStatus = async (id, status, adminReply = '') => {
    try {
      setActionLoading(true);
      
      const response = await axios.put(
        `${API_URL}/feedback/admin/${id}/status`,
        { 
          status, 
          adminReply: adminReply || undefined,
          repliedAt: adminReply ? new Date().toISOString() : undefined
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Update local state
        setFeedbacks(prev => 
          prev.map(fb => 
            fb._id === id ? { ...fb, status, adminReply: adminReply || fb.adminReply, repliedAt: adminReply ? new Date().toISOString() : fb.repliedAt } : fb
          )
        );
        
        alert(`Status updated to ${status}`);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const sendReply = async () => {
    if (!replyMessage.trim()) {
      alert('Please enter a reply message');
      return;
    }

    try {
      setActionLoading(true);
      
      await updateFeedbackStatus(selectedFeedback._id, 'reviewed', replyMessage);
      
      setReplyMessage('');
      setShowReplyModal(false);
      setSelectedFeedback(null);
      alert('Reply sent successfully');
    } catch (err) {
      console.error('Error sending reply:', err);
      alert('Failed to send reply');
    } finally {
      setActionLoading(false);
    }
  };

  const deleteFeedback = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;

    try {
      setActionLoading(true);
      
      const response = await axios.delete(
        `${API_URL}/feedback/admin/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Remove from local state
        setFeedbacks(prev => prev.filter(fb => fb._id !== id));
        alert('Feedback deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Failed to delete feedback');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const colorClass = status === 'resolved' ? 'bg-green-100 text-green-800' :
                      status === 'reviewed' ? 'bg-yellow-100 text-yellow-800' :
                      status === 'archived' ? 'bg-gray-100 text-gray-800' :
                      'bg-blue-100 text-blue-800';
    
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colorClass}`}>
        {status}
      </span>
    );
  };

  // Sample data fallback
  const getSampleFeedbacks = () => [
    { 
      _id: 1, 
      userName: 'John Doe', 
      userEmail: 'john@example.com',
      category: 'food', 
      rating: 4, 
      message: 'Food quality has improved recently.', 
      createdAt: '2024-01-18T10:30:00Z',
      status: 'pending',
      adminReply: ''
    },
    { 
      _id: 2, 
      userName: 'Jane Smith', 
      userEmail: 'jane@example.com',
      category: 'facilities', 
      rating: 5, 
      message: 'Rooms are very clean and well maintained.', 
      createdAt: '2024-01-17T14:20:00Z',
      status: 'resolved',
      adminReply: 'Thank you for your positive feedback!'
    }
  ];

  return (
    <div className="h-screen flex flex-col p-4 bg-gray-50">
      {/* Header with Actions */}
      <div className="flex justify-between items-center mb-4">
         
        <div className="flex gap-2">
          <button
            onClick={fetchFeedbacks}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => {
              const dataStr = JSON.stringify(feedbacks, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
              const linkElement = document.createElement('a');
              linkElement.setAttribute('href', dataUri);
              linkElement.setAttribute('download', `feedback-${new Date().toISOString().split('T')[0]}.json`);
              linkElement.click();
            }}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards - Compact */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-white rounded-lg shadow p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Total Feedback</p>
              <p className="text-xl font-bold text-gray-800">{stats.totalCount}</p>
            </div>
            <MessageSquare className="w-5 h-5 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Avg Rating</p>
              <div className="flex items-center gap-1">
                <p className="text-xl font-bold text-gray-800">{stats.averageRating}</p>
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              </div>
            </div>
            <Star className="w-5 h-5 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Pending</p>
              <p className="text-xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <Clock className="w-5 h-5 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Resolved</p>
              <p className="text-xl font-bold text-green-600">{stats.resolved}</p>
            </div>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
        </div>
      </div>

      {/* Filters Section - Compact */}
      <div className="bg-white rounded-lg shadow mb-4">
        <div className="p-3 border-b">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg w-40"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button
                onClick={() => {
                  setRatingFilter('all');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSearchTerm('');
                }}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-3 grid grid-cols-3 gap-3">
          {/* Rating Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Rating</label>
            <div className="flex flex-wrap gap-1">
              {['all', '5', '4', '3', '2', '1'].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setRatingFilter(rating)}
                  className={`px-2 py-1 text-xs rounded ${
                    ratingFilter === rating
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {rating === 'all' ? 'All' : `${rating}★`}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <div className="flex flex-wrap gap-1">
              {['all', 'pending', 'reviewed', 'resolved', 'archived'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2 py-1 text-xs rounded ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
            <select
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="facilities">Facilities</option>
              <option value="food">Food</option>
              <option value="staff">Staff</option>
              <option value="security">Security</option>
              <option value="events">Events</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mr-3" />
          <span className="text-gray-700">Loading feedback data...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Feedback List - Scrollable within fixed height */}
      {!loading && !error && (
        <div className="flex-1 overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">
                Showing {filteredFeedbacks.length} feedbacks
              </span>
              <span className="text-xs text-gray-500">
                Sorted by latest
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-1">
              {filteredFeedbacks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500">
                  <MessageSquare className="w-12 h-12 mb-3 text-gray-300" />
                  <p className="font-medium text-black">No feedback found</p>
                  <p className="text-sm text-gray-600">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFeedbacks.map((feedback) => (
                    <div key={feedback._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="font-medium text-gray-800">
                              {feedback.userName || 'Anonymous'}
                            </div>
                            {!feedback.anonymous && feedback.userEmail && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {feedback.userEmail}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-3 h-3 ${i < feedback.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                                />
                              ))}
                            </div>
                            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-800 rounded">
                              {feedback.category}
                            </span>
                            {getStatusBadge(feedback.status)}
                            <span className="text-xs text-gray-500 ml-auto">
                              {formatDate(feedback.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{feedback.message}</p>

                      {/* Admin Reply Section */}
                      {feedback.adminReply && (
                        <div className="mb-3 p-2 bg-blue-50 border border-blue-100 rounded">
                          <div className="flex items-center gap-1 mb-1">
                            <CheckCircle className="w-3 h-3 text-green-600" />
                            <span className="text-xs font-medium text-gray-800">Admin Response:</span>
                            <span className="text-xs text-gray-500 ml-auto">
                              {formatDate(feedback.repliedAt)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-700">{feedback.adminReply}</p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => {
                              setSelectedFeedback(feedback);
                              setShowReplyModal(true);
                            }}
                            disabled={actionLoading}
                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 disabled:opacity-50"
                          >
                            <MessageSquare className="w-3 h-3" />
                            Reply
                          </button>

                          <select
                            value={feedback.status}
                            onChange={(e) => updateFeedbackStatus(feedback._id, e.target.value)}
                            disabled={actionLoading}
                            className="text-xs border border-gray-300 rounded px-1.5 py-1 disabled:opacity-50"
                          >
                            <option value="pending">Pending</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>

                        <button 
                          onClick={() => deleteFeedback(feedback._id)}
                          disabled={actionLoading}
                          className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="p-4 border-b">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">
                  Reply to {selectedFeedback.userName || 'Anonymous'}
                </h3>
                <button
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedFeedback(null);
                    setReplyMessage('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Category: {selectedFeedback.category} • Rating: {selectedFeedback.rating}/5
              </p>
            </div>

            <div className="p-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Reply
                </label>
                <textarea
                  className="w-full h-32 px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Type your response here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedFeedback(null);
                    setReplyMessage('');
                  }}
                  className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={sendReply}
                  disabled={actionLoading || !replyMessage.trim()}
                  className="px-3 py-1.5 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {actionLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    'Send Reply'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackAdmin;