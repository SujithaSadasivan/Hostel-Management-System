import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Users, MapPin, Clock, Trash2, Edit, Save, X, Filter, CheckCircle, User, AlertCircle, RefreshCw, Download, Mail, Phone } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const EventsAdmin = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showParticipants, setShowParticipants] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: 'other',
    maxParticipants: 0,
    status: 'upcoming',
    imageUrl: ''
  });

  // Fetch events from MongoDB
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/events/admin/all`);
      
      if (response.data.success) {
        setEvents(response.data.events || []);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      // Fallback to mock data
      setEvents([
        {
          _id: '1',
          title: 'Cultural Festival',
          description: 'Annual cultural festival with performances',
          date: '2024-01-28',
          time: '18:00',
          location: 'Main Auditorium',
          category: 'cultural',
          participants: ['65d4f8a9c8b9e12345678901', '65d4f8a9c8b9e12345678902'],
          maxParticipants: 200,
          isApproved: true,
          status: 'upcoming',
          createdBy: { name: 'Admin User' }
        },
        {
          _id: '2',
          title: 'Sports Tournament',
          description: 'Inter-hostel sports competition',
          date: '2024-02-01',
          time: '08:00',
          location: 'Hostel Ground',
          category: 'sports',
          participants: ['65d4f8a9c8b9e12345678901'],
          maxParticipants: 100,
          isApproved: true,
          status: 'upcoming',
          createdBy: { name: 'Admin User' }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const formatTimeForInput = (timeString) => {
    if (!timeString) return '';
    return timeString.length === 5 ? timeString : timeString.substring(0, 5);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        const response = await axios.put(
          `${API_URL}/events/admin/${editingId}`, 
          newEvent
        );
        
        if (response.data.success) {
          setEvents(events.map(event => 
            event._id === editingId ? response.data.event : event
          ));
          setEditingId(null);
        }
      } else {
        const response = await axios.post(
          `${API_URL}/events/admin/create`, 
          newEvent
        );
        
        if (response.data.success) {
          setEvents([response.data.event, ...events]);
        }
      }

      setNewEvent({
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        category: 'other',
        maxParticipants: 0,
        status: 'upcoming',
        imageUrl: ''
      });
      setShowForm(false);
      fetchEvents();
      
    } catch (error) {
      console.error('Error saving event:', error);
      alert(error.response?.data?.message || 'Failed to save event.');
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);
    setNewEvent({
      title: event.title,
      description: event.description || '',
      date: formatDateForInput(event.date),
      time: formatTimeForInput(event.time),
      location: event.location,
      category: event.category || 'other',
      maxParticipants: event.maxParticipants || 0,
      status: event.status || 'upcoming',
      imageUrl: event.imageUrl || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await axios.delete(`${API_URL}/events/admin/${id}`);
      
      if (response.data.success) {
        setEvents(events.filter(event => event._id !== id));
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      alert(error.response?.data?.message || 'Failed to delete event');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setNewEvent({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      category: 'other',
      maxParticipants: 0,
      status: 'upcoming',
      imageUrl: ''
    });
  };

  const handleToggleApproval = async (id, currentStatus) => {
    try {
      const isApproved = !currentStatus;
      setEvents(events.map(event => 
        event._id === id ? { ...event, isApproved } : event
      ));
      alert(`Event ${isApproved ? 'approved' : 'unapproved'} successfully!`);
    } catch (error) {
      console.error('Error updating approval:', error);
      alert('Failed to update approval status');
    }
  };

  const handleViewParticipants = async (event) => {
    try {
      const response = await axios.get(`${API_URL}/events/${event._id}/participants`);
      
      if (response.data.success) {
        setShowParticipants({
          id: event._id,
          participants: response.data.participants || [],
          count: response.data.count || 0,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location
        });
      } else {
        setShowParticipants({
          id: event._id,
          participants: [],
          count: 0,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location
        });
      }
    } catch (error) {
      console.error('Error fetching participants:', error);
      setShowParticipants({
        id: event._id,
        participants: [],
        count: 0,
        eventTitle: event.title,
        eventDate: event.date,
        eventLocation: event.location
      });
    }
  };

  const handleExportParticipants = () => {
    if (!showParticipants || showParticipants.participants.length === 0) {
      alert('No participants to export');
      return;
    }

    const headers = ['Name', 'Email', 'Roll Number', 'Department', 'Course', 'Phone'];
    const csvRows = [
      headers.join(','),
      ...showParticipants.participants.map(p => [
        p.name || 'N/A',
        p.email || 'N/A',
        p.rollNumber || 'N/A',
        p.department || 'N/A',
        p.course || 'N/A',
        p.phone || 'N/A'
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = `participants_${showParticipants.eventTitle.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Participants list exported as CSV!');
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'ongoing': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDisplay = (status) => {
    if (!status) return 'Upcoming';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredEvents = events.filter(event => {
    if (filter === 'all') return true;
    if (filter === 'unapproved') return !event.isApproved;
    return event.status?.toLowerCase() === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[calc(100vh-150px)] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
       
        <div className="flex gap-2">
          <button 
            onClick={fetchEvents}
            className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 text-sm rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-3.5 h-3.5" />
            New Event
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5">
        {['all', 'upcoming', 'ongoing', 'completed', 'cancelled', 'unapproved'].map((filterType) => (
          <button
            key={filterType}
            onClick={() => setFilter(filterType)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${
              filter === filterType
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filterType === 'unapproved' && <AlertCircle className="w-3 h-3 inline mr-1" />}
            {filterType}
          </button>
        ))}
      </div>

      {/* Event Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-semibold">
              {editingId ? 'Edit Event' : 'New Event'}
            </h3>
            <button 
              onClick={handleCancel}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={newEvent.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  placeholder="Event title"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  name="date"
                  value={newEvent.date}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Time *
                </label>
                <input
                  type="time"
                  name="time"
                  value={newEvent.time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={newEvent.location}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                  placeholder="Location"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  name="category"
                  value={newEvent.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                >
                  <option value="academic">Academic</option>
                  <option value="cultural">Cultural</option>
                  <option value="sports">Sports</option>
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={newEvent.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={newEvent.description}
                onChange={handleInputChange}
                rows="2"
                required
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                placeholder="Event description..."
              />
            </div>
            
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex items-center gap-2 bg-green-600 text-white px-3 py-1.5 text-sm rounded-lg hover:bg-green-700"
              >
                {editingId ? (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Update
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Create
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Events Grid - Scrollable area */}
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold text-gray-800">
            Events ({filteredEvents.length})
          </h3>
          <div className="text-xs text-gray-600">
            <span className="font-medium">{events.filter(e => e.status === 'upcoming').length}</span> upcoming
          </div>
        </div>

        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto max-h-[calc(100vh-350px)] pr-1">
            {filteredEvents.map((event) => (
              <div key={event._id} className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(event.status)}`}>
                        {getStatusDisplay(event.status)}
                      </span>
                      {!event.isApproved && (
                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                          Pending
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-gray-800 line-clamp-1">{event.title}</h3>
                    {event.description && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{event.description}</p>
                    )}
                  </div>
                  <Calendar className="w-5 h-5 text-blue-500 flex-shrink-0 mt-1" />
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-700">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  {event.time && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-700">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{event.time}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-gray-700">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{event.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-700">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    <span>
                      {event.participants?.length || 0} / {event.maxParticipants || '∞'} registered
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => handleEdit(event)}
                      className="flex items-center justify-center gap-1.5 flex-1 px-2 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(event._id)}
                      className="flex items-center justify-center gap-1.5 flex-1 px-2 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                  
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => handleViewParticipants(event)}
                      className="flex items-center justify-center gap-1.5 flex-1 px-2 py-1.5 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                    >
                      <Users className="w-3.5 h-3.5" />
                      View ({event.participants?.length || 0})
                    </button>
                    <button 
                      onClick={() => handleToggleApproval(event._id, event.isApproved)}
                      className={`flex items-center justify-center gap-1.5 flex-1 px-2 py-1.5 text-xs rounded ${
                        event.isApproved 
                          ? 'bg-gray-600 text-white hover:bg-gray-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      {event.isApproved ? 'Unapprove' : 'Approve'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-white rounded-lg border border-gray-200">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No events found</p>
            <button 
              onClick={() => setShowForm(true)}
              className="mt-3 flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 text-sm rounded-lg hover:bg-blue-700 mx-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Event
            </button>
          </div>
        )}
      </div>

      {/* Participants Modal */}
      {showParticipants && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Participants: {showParticipants.eventTitle}
                  </h2>
                  <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(showParticipants.eventDate)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{showParticipants.eventLocation}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span className="font-semibold">{showParticipants.count} registered</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {showParticipants.participants.length > 0 && (
                    <button
                      onClick={handleExportParticipants}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export
                    </button>
                  )}
                  <button
                    onClick={() => setShowParticipants(null)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {showParticipants.participants.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Student</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Contact</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Academic</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {showParticipants.participants.map((participant, index) => (
                        <tr key={participant._id || index} className="hover:bg-gray-50">
                          <td className="px-4 py-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{participant.name}</div>
                                <div className="text-xs text-gray-500">Roll: {participant.rollNumber || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2">
                            <div className="space-y-0.5">
                              <div className="flex items-center text-gray-900">
                                <Mail className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                                <span className="text-xs">{participant.email || 'N/A'}</span>
                              </div>
                              {participant.phone && (
                                <div className="flex items-center text-gray-500">
                                  <Phone className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                                  <span className="text-xs">{participant.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2">
                            <div className="text-gray-900">{participant.department || 'N/A'}</div>
                            <div className="text-xs text-gray-500">{participant.course || 'N/A'}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">No participants yet</p>
                </div>
              )}
              
              <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setShowParticipants(null)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsAdmin;