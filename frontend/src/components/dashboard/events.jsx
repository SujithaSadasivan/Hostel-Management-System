import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Users, Tag, CalendarDays } from 'lucide-react';
import axios from 'axios';

const UserEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Backend API URL
  const API_URL = 'http://localhost:5000/api';

  // Fetch events on component mount
  useEffect(() => {
    fetchEvents();
  }, []);

  // Filter events when selectedCategory changes
  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(event => 
        event.category && event.category.toLowerCase() === selectedCategory.toLowerCase()
      ));
    }
  }, [events, selectedCategory]);

  // Fetch events from backend - FIXED ENDPOINT
  const fetchEvents = async () => {
    setLoading(true);
    setError('');
    try {
      // Try different possible endpoints
      const response = await axios.get(`${API_URL}/events/student/all`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.success) {
        const eventsData = response.data.events || [];
        console.log('Fetched events:', eventsData);
        setEvents(eventsData);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(eventsData
          .map(event => event.category)
          .filter(Boolean))];
        setCategories(uniqueCategories);
      } else {
        setError('No events found');
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      setError('Failed to load events. Please try again later.');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  // Register for an event - FIXED ENDPOINT
  const handleRegister = async (eventId) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!user._id || !user.name || !user.email) {
      alert('Please login to register for events');
      return;
    }

    // Prepare registration data
    const registrationData = {
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      userRollNumber: user.rollNumber || '',
      userDepartment: user.department || '',
      userCourse: user.course || '',
      userPhone: user.phone || ''
    };

    try {
      const response = await axios.post(
        `${API_URL}/events/student/${eventId}/register`,
        registrationData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        alert(response.data.message);
        
        // Refresh events to show updated registration count
        fetchEvents();
      }
    } catch (error) {
      console.error('Error registering for event:', error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to register. Please try again.');
      }
    }
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return 'Date TBD';
    }
  };

  // Format time
  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Time TBD';
    }
  };

  // Check if user is already registered
  const isUserRegistered = (event) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user._id) return false;
    
    return event.participants?.some(
      participant => participant.userId === user._id
    );
  };

  // Check if event is full
  const isEventFull = (event) => {
    return event.maxParticipants > 0 && 
           event.participants?.length >= event.maxParticipants;
  };

  // Check if event is upcoming
  const isUpcoming = (dateString) => {
    try {
      const eventDate = new Date(dateString);
      const today = new Date();
      return eventDate > today;
    } catch (e) {
      return false;
    }
  };

  return (
    <div className="h-screen flex flex-col p-4 bg-blue-50 overflow-hidden">
      
      {/* Header - Compact */}
      <div className="mb-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-black mb-1 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Hostel Events & Activities
        </h2>
        <p className="text-xs text-gray-600">Stay updated with upcoming hostel events</p>
      </div>

      {/* Category Filter - Compact */}
      {categories.length > 0 && (
        <div className="mb-3 flex-shrink-0">
          <div className="flex flex-wrap gap-1 mb-2">
            <button
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-black border border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => setSelectedCategory('all')}
            >
              All Events
            </button>
            {categories.map((category, index) => (
              <button
                key={index}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${
                  selectedCategory === category.toLowerCase()
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-black border border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedCategory(category.toLowerCase())}
              >
                <Tag className="w-3 h-3" />
                {category}
              </button>
            ))}
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs text-gray-600">
              Showing {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
              {selectedCategory !== 'all' && ` in "${selectedCategory}"`}
            </p>
            <button
              onClick={fetchEvents}
              className="flex items-center gap-1 px-3 py-1 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50"
            >
              <CalendarDays className="w-3 h-3" />
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && !loading && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg text-xs flex-shrink-0">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Main Content - Scrollable Area */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 text-sm">Loading events...</span>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
            {filteredEvents.map((event) => (
              <div 
                key={event._id} 
                className={`bg-white border rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col ${
                  isUpcoming(event.date) ? 'border-blue-200' : 'border-gray-200'
                }`}
                style={{ minHeight: '320px' }}
              >
                {/* Event Image */}
                <div className="h-32 overflow-hidden bg-gray-100 relative">
                  {event.image ? (
                    <img 
                      src={event.image} 
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-blue-100 to-indigo-100">
                      <Calendar className="w-10 h-10 text-blue-300" />
                    </div>
                  )}
                  {isUpcoming(event.date) && (
                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-semibold rounded-full">
                        UPCOMING
                      </span>
                    </div>
                  )}
                </div>

                {/* Event Details */}
                <div className="p-3 flex-1 flex flex-col">
                  {/* Category */}
                  <div className="mb-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                      <Tag className="w-3 h-3" />
                      {event.category || 'General'}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold text-black mb-1 line-clamp-1">
                    {event.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2 flex-1">
                    {event.description}
                  </p>

                  {/* Event Details */}
                  <div className="space-y-2 mb-3">
                    {/* Date & Time */}
                    <div className="flex flex-wrap gap-2">
                      <div className="flex items-center gap-1 text-gray-700">
                        <Calendar className="w-3 h-3" />
                        <span className="text-xs">{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-700">
                        <Clock className="w-3 h-3" />
                        <span className="text-xs">{formatTime(event.date)}</span>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-1 text-gray-700">
                      <MapPin className="w-3 h-3" />
                      <span className="text-xs">{event.location || 'TBD'}</span>
                    </div>

                    {/* Participants */}
                    <div className="flex items-center gap-1 text-gray-700">
                      <Users className="w-3 h-3" />
                      <span className="text-xs">
                        {event.participants?.length || 0} / {event.maxParticipants > 0 ? event.maxParticipants : '∞'}
                      </span>
                      {isEventFull(event) && (
                        <span className="px-1 py-0.5 bg-red-100 text-red-800 text-xs font-medium rounded-full ml-1">
                          FULL
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Register Button */}
                  <button
                    onClick={() => handleRegister(event._id)}
                    disabled={isUserRegistered(event) || isEventFull(event) || event.status !== 'upcoming'}
                    className={`w-full py-2 rounded text-xs font-medium transition-colors mt-auto ${
                      isUserRegistered(event)
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : isEventFull(event) || event.status !== 'upcoming'
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isUserRegistered(event)
                      ? '✓ Registered'
                      : isEventFull(event)
                      ? 'Event Full'
                      : event.status !== 'upcoming'
                      ? 'Registration Closed'
                      : 'Register Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-white border border-gray-200 rounded-lg p-4">
            <Calendar className="w-12 h-12 text-gray-300 mb-3" />
            <h3 className="text-base font-bold text-gray-700 mb-1">No Events Available</h3>
            <p className="text-xs text-gray-500 text-center mb-4">
              {selectedCategory !== 'all' 
                ? `No events found in "${selectedCategory}" category`
                : 'No events have been scheduled yet. Check back later!'}
            </p>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="px-4 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
              >
                View All Events
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer Note */}
      {filteredEvents.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-200 flex-shrink-0">
          <p className="text-xs text-gray-600 text-center">
            Events are updated by hostel administration. Check back regularly for new activities!
          </p>
        </div>
      )}
    </div>
  );
};

export default UserEvents;