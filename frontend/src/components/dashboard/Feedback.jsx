import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send, Clock, User, Trash2, CheckCircle } from 'lucide-react';
import axios from 'axios';

const UserFeedback = () => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState({
    category: '',
    message: '',
    anonymous: false
  });
  const [feedbacks, setFeedbacks] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Backend API URL
  const API_URL = 'http://localhost:5000/api';

  // Get current user
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  // Fetch user's feedback on mount
  useEffect(() => {
    if (currentUser._id) {
      fetchUserFeedbacks();
    }
  }, [currentUser._id]);

  // Fetch from backend
  const fetchUserFeedbacks = async () => {
    if (!currentUser._id) return;
    
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}/feedback/user/${currentUser._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        setFeedbacks(response.data.feedbacks || []);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
      // Fallback to localStorage if API fails
      try {
        const savedFeedbacks = localStorage.getItem('hostelFeedbacks');
        if (savedFeedbacks) {
          setFeedbacks(JSON.parse(savedFeedbacks));
        }
      } catch (err) {
        console.error('Error loading from localStorage:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  // Save to localStorage as backup
  useEffect(() => {
    if (feedbacks.length > 0) {
      localStorage.setItem('hostelFeedbacks', JSON.stringify(feedbacks));
    }
  }, [feedbacks]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser._id) {
      alert('Please login to submit feedback');
      return;
    }
    
    if (!feedback.category || !feedback.message) {
      alert('Please fill in all required fields');
      return;
    }

    // Prepare data for backend
    const feedbackData = {
      userId: currentUser._id,
      userName: feedback.anonymous ? 'Anonymous User' : (currentUser.name || 'User'),
      userEmail: feedback.anonymous ? 'anonymous@example.com' : (currentUser.email || ''),
      category: feedback.category,
      rating: rating || 0,
      message: feedback.message.trim()
    };

    setSubmitting(true);
    
    try {
      // Submit to backend
      const response = await axios.post(
        `${API_URL}/feedback/submit`,
        feedbackData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        // Add to local state
        const newFeedback = {
          ...response.data.feedback,
          id: response.data.feedback._id || Date.now(),
          date: new Date().toISOString(),
          status: 'submitted'
        };
        
        setFeedbacks(prev => [newFeedback, ...prev]);
        
        // Show success indicator
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        
        // Reset form
        setRating(0);
        setFeedback({ category: '', message: '', anonymous: false });
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      
      // Fallback to localStorage if API fails
      const newFeedback = {
        id: Date.now(),
        rating: rating || 0,
        ...feedback,
        date: new Date().toISOString(),
        status: 'submitted'
      };
      
      setFeedbacks(prev => [newFeedback, ...prev]);
      
      // Show success indicator
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
      // Reset form
      setRating(0);
      setFeedback({ category: '', message: '', anonymous: false });
    } finally {
      setSubmitting(false);
    }
  };

  const deleteFeedback = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) {
      return;
    }

    try {
      // Try to delete from backend
      await axios.delete(
        `${API_URL}/feedback/admin/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Update local state
      setFeedbacks(prev => prev.filter(fb => fb._id !== id && fb.id !== id));
    } catch (error) {
      console.error('Error deleting from backend:', error);
      // Fallback to local deletion
      setFeedbacks(prev => prev.filter(fb => fb._id !== id && fb.id !== id));
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Success Indicator */}
      {showSuccess && (
        <div className="mb-2 p-1.5 bg-green-50 border border-green-200 rounded flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs text-green-700 font-medium">Feedback submitted!</span>
        </div>
      )}

      {/* Header - Compact */}
      <div className="mb-2">
        <h2 className="text-lg font-bold text-black mb-0.5 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4" />
          Feedback & Suggestions
        </h2>
        <p className="text-xs text-gray-600">Share your hostel experience</p>
      </div>

      {/* Main Content Grid - Compact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 min-h-[420px]">
        {/* Left Column - Feedback Form */}
        <div className="bg-white border border-black rounded p-2.5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-black mb-1.5">Submit Feedback</h3>
            
            <form onSubmit={handleSubmit} className="space-y-2">
              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center gap-0.5 mb-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5"
                      disabled={submitting}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm font-medium text-black">
                  {rating > 0 ? `${rating}.0 Stars` : 'Select rating'}
                </span>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Category *
                </label>
                <select
                  required
                  className="w-full px-2 py-1 text-sm border border-black rounded"
                  value={feedback.category}
                  onChange={(e) => setFeedback({...feedback, category: e.target.value})}
                  disabled={submitting}
                >
                  <option value="">Select Category</option>
                  <option value="facilities">Facilities & Maintenance</option>
                  <option value="food">Food & Mess</option>
                  <option value="staff">Staff Behavior</option>
                  <option value="security">Security</option>
                  <option value="events">Events & Activities</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Your Message *
                </label>
                <textarea
                  required
                  placeholder="Share your detailed feedback..."
                  className="w-full h-28 px-2 py-1 text-sm border border-black rounded"
                  value={feedback.message}
                  onChange={(e) => setFeedback({...feedback, message: e.target.value})}
                  disabled={submitting}
                />
              </div>
            </form>
          </div>

          {/* Bottom section with checkbox and submit button */}
          <div className="pt-2">
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                id="anonymous"
                className="w-3 h-3 text-blue-600 border-black rounded"
                checked={feedback.anonymous}
                onChange={(e) => setFeedback({...feedback, anonymous: e.target.checked})}
                disabled={submitting}
              />
              <label htmlFor="anonymous" className="ml-1.5 text-sm text-black">
                Submit anonymously
              </label>
            </div>

            <button
              type="submit"
              onClick={handleSubmit}
              disabled={submitting || !currentUser._id}
              className="w-full flex items-center justify-center gap-1 px-2 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Feedback
                </>
              )}
            </button>
            
            {!currentUser._id && (
              <p className="text-xs text-red-600 text-center mt-1">
                Please login to submit feedback
              </p>
            )}
          </div>
        </div>

        {/* Right Column - Feedback History - Compact */}
        <div className="bg-white border border-black rounded p-2.5">
          <div className="flex justify-between items-center mb-1.5">
            <h3 className="text-base font-semibold text-black">Feedback History</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full">
                {feedbacks.length}
              </span>
              <button 
                onClick={fetchUserFeedbacks}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Compact feedback items */}
          <div className="space-y-1.5">
            {loading ? (
              <div className="flex justify-center p-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            ) : feedbacks.length > 0 ? (
              <>
                {feedbacks.slice(0, 3).map((fb) => (
                  <div key={fb._id || fb.id} className="bg-gray-50 border border-gray-300 rounded p-1.5">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-1">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-2 h-2 ${
                                i < fb.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium px-1 py-0.5 bg-gray-200 text-black rounded">
                          {fb.category}
                        </span>
                        {fb.status && (
                          <span className={`text-xs px-1 py-0.5 rounded ${
                            fb.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            fb.status === 'resolved' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {fb.status}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => deleteFeedback(fb._id || fb.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-2 h-2" />
                      </button>
                    </div>
                    
                    <p className="text-xs text-black mb-1 line-clamp-1">
                      {fb.message}
                    </p>
                    
                    <div className="flex justify-between items-center text-xs text-gray-600">
                      <div className="flex items-center gap-0.5">
                        <Clock className="w-2 h-2" />
                        {formatDate(fb.date || fb.createdAt)}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {fb.anonymous || (fb.userName && fb.userName.includes('Anonymous')) ? (
                          <>
                            <User className="w-2 h-2" />
                            <span className="text-xs">Anon</span>
                          </>
                        ) : (
                          <span className="text-green-700 font-medium text-xs">✓</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Show "View More" if there are more than 3 feedbacks */}
                {feedbacks.length > 3 && (
                  <div className="text-center pt-0.5">
                    <span className="text-xs text-blue-600">
                      + {feedbacks.length - 3} more
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-500 p-2">
                <MessageSquare className="w-6 h-6 mb-1 text-gray-400" />
                <p className="text-xs font-medium text-black mb-0.5">No feedback yet</p>
                <p className="text-xs text-gray-600">Submit your first feedback</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserFeedback;