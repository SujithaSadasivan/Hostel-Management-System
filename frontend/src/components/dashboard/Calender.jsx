import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Bell, Plus, 
  Trash2, X, Clock, Calendar as CalendarIcon,
  Bookmark
} from 'lucide-react';

const CalendarView = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [notes, setNotes] = useState({});
  const [reminders, setReminders] = useState({});
  const [newNote, setNewNote] = useState('');
  const [newReminder, setNewReminder] = useState({
    title: '',
    time: '09:00',
    description: ''
  });
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Load saved data from localStorage ONCE when component mounts
  useEffect(() => {
    try {
      console.log('Loading data from localStorage...');
      
      // Load notes
      const savedNotes = localStorage.getItem('hostelCalendarNotes');
      console.log('Saved notes from localStorage:', savedNotes);
      
      if (savedNotes) {
        const parsedNotes = JSON.parse(savedNotes);
        console.log('Parsed notes:', parsedNotes);
        setNotes(parsedNotes);
      } else {
        console.log('No saved notes found');
        setNotes({});
      }
      
      // Load reminders
      const savedReminders = localStorage.getItem('hostelCalendarReminders');
      console.log('Saved reminders from localStorage:', savedReminders);
      
      if (savedReminders) {
        const parsedReminders = JSON.parse(savedReminders);
        console.log('Parsed reminders:', parsedReminders);
        setReminders(parsedReminders);
      } else {
        console.log('No saved reminders found');
        setReminders({});
      }
      
      // Mark data as loaded
      setIsDataLoaded(true);
      
      // Check for today's reminders
      checkTodayReminders();
      
    } catch (error) {
      console.error('Error loading calendar data:', error);
      setIsDataLoaded(true);
    }
  }, []); // Empty dependency array - runs only once on mount

  // Save notes to localStorage whenever notes change
  useEffect(() => {
    if (isDataLoaded) {
      console.log('Saving notes to localStorage:', notes);
      try {
        localStorage.setItem('hostelCalendarNotes', JSON.stringify(notes));
        console.log('Notes saved successfully');
      } catch (error) {
        console.error('Error saving notes:', error);
      }
    }
  }, [notes, isDataLoaded]);

  // Save reminders to localStorage whenever reminders change
  useEffect(() => {
    if (isDataLoaded) {
      console.log('Saving reminders to localStorage:', reminders);
      try {
        localStorage.setItem('hostelCalendarReminders', JSON.stringify(reminders));
        console.log('Reminders saved successfully');
      } catch (error) {
        console.error('Error saving reminders:', error);
      }
    }
  }, [reminders, isDataLoaded]);

  // Check for reminders on current day
  const checkTodayReminders = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayReminders = reminders[today] || [];
    
    if (todayReminders.length > 0) {
      todayReminders.forEach(reminder => {
        if (!reminder.notified) {
          showReminderNotification(reminder);
          // Update reminder to mark as notified
          setReminders(prev => ({
            ...prev,
            [today]: prev[today].map(r => 
              r.id === reminder.id ? { ...r, notified: true } : r
            )
          }));
        }
      });
    }
  };

  // Show reminder notification
  const showReminderNotification = (reminder) => {
    if (Notification.permission === 'granted') {
      new Notification('📅 Calendar Reminder', {
        body: `${reminder.title}\n${reminder.description || ''}\nTime: ${reminder.time}`,
        icon: '/favicon.ico'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('📅 Calendar Reminder', {
            body: `${reminder.title}\nTime: ${reminder.time}`,
            icon: '/favicon.ico'
          });
        }
      });
    }
  };

  // Get days in month
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month
  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);
    
    const days = [];
    
    // Previous month's days
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthDays - i);
      days.push({
        date,
        isCurrentMonth: false,
        dateStr: date.toISOString().split('T')[0]
      });
    }
    
    // Current month's days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        dateStr: date.toISOString().split('T')[0]
      });
    }
    
    // Next month's days
    const totalCells = 42; // 6 weeks * 7 days
    const nextMonthDays = totalCells - days.length;
    for (let i = 1; i <= nextMonthDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        dateStr: date.toISOString().split('T')[0]
      });
    }
    
    return days;
  };

  // Add note to date
  const addNote = () => {
    if (!selectedDate || !newNote.trim()) return;
    
    const dateStr = selectedDate.toISOString().split('T')[0];
    const noteId = Date.now().toString();
    
    const newNoteObj = {
      id: noteId,
      text: newNote,
      createdAt: new Date().toISOString()
    };
    
    console.log('Adding note for date:', dateStr, 'Note:', newNoteObj);
    
    setNotes(prev => {
      const updatedNotes = {
        ...prev,
        [dateStr]: [...(prev[dateStr] || []), newNoteObj]
      };
      console.log('Updated notes:', updatedNotes);
      return updatedNotes;
    });
    
    setNewNote('');
    setShowNoteModal(false);
    
    // Show confirmation
    //alert(`✅ Note saved for ${selectedDate.toLocaleDateString()}`);
  };

  // Delete note
  const deleteNote = (dateStr, noteId) => {
    console.log('Deleting note:', noteId, 'from date:', dateStr);
    
    setNotes(prev => {
      const updatedNotes = {
        ...prev,
        [dateStr]: (prev[dateStr] || []).filter(note => note.id !== noteId)
      };
      
      // If no notes left for this date, remove the date key
      if (updatedNotes[dateStr].length === 0) {
        delete updatedNotes[dateStr];
      }
      
      return updatedNotes;
    });
  };

  // Add reminder
  const addReminder = () => {
    if (!selectedDate || !newReminder.title.trim()) return;
    
    const dateStr = selectedDate.toISOString().split('T')[0];
    const reminderId = Date.now().toString();
    
    const newReminderObj = {
      id: reminderId,
      ...newReminder,
      createdAt: new Date().toISOString(),
      notified: false
    };
    
    console.log('Adding reminder for date:', dateStr, 'Reminder:', newReminderObj);
    
    setReminders(prev => {
      const updatedReminders = {
        ...prev,
        [dateStr]: [...(prev[dateStr] || []), newReminderObj]
      };
      console.log('Updated reminders:', updatedReminders);
      return updatedReminders;
    });
    
    setNewReminder({ title: '', time: '09:00', description: '' });
    setShowReminderModal(false);
    
    //alert(`✅ Reminder set for ${selectedDate.toLocaleDateString()} at ${newReminder.time}`);
  };

  // Delete reminder
  const deleteReminder = (dateStr, reminderId) => {
    console.log('Deleting reminder:', reminderId, 'from date:', dateStr);
    
    setReminders(prev => {
      const updatedReminders = {
        ...prev,
        [dateStr]: (prev[dateStr] || []).filter(reminder => reminder.id !== reminderId)
      };
      
      // If no reminders left for this date, remove the date key
      if (updatedReminders[dateStr].length === 0) {
        delete updatedReminders[dateStr];
      }
      
      return updatedReminders;
    });
  };

  // Check if date has notes or reminders
  const getDateInfo = (dateStr) => {
    const dateNotes = notes[dateStr] || [];
    const dateReminders = reminders[dateStr] || [];
    const isToday = dateStr === new Date().toISOString().split('T')[0];
    
    return { dateNotes, dateReminders, isToday };
  };

  const days = generateCalendarDays();
  const monthYear = currentDate.toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  // Clear all data (for debugging)
  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all notes and reminders?')) {
      localStorage.removeItem('hostelCalendarNotes');
      localStorage.removeItem('hostelCalendarReminders');
      setNotes({});
      setReminders({});
      alert('All data cleared!');
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Debug button (remove in production) */}
      <button 
        onClick={clearAllData}
        className="self-end mb-2 px-2 py-1 bg-red-100 text-red-700 text-xs rounded hover:bg-red-200"
      >
        Clear All Data
      </button>

      {/* Main Calendar Container */}
      <div className="bg-blue-50 border border-black rounded-xl p-4 flex flex-col h-full">
        
        {/* Calendar Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-black">Calendar</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
              className="p-1 hover:bg-gray-100 rounded text-black"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-semibold min-w-[120px] text-center text-black">
              {monthYear}
            </h3>
            <button
              onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
              className="p-1 hover:bg-gray-100 rounded text-black"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setCurrentDate(new Date());
                setSelectedDate(new Date());
              }}
              className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
            >
              Today
            </button>
          </div>
        </div>

        {/* Calendar Days Header */}
        <div className="grid grid-cols-7 gap-0.5 mt-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
            <div key={day} className="text-center text-xs font-medium text-black py-0.5">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((day, index) => {
            const { dateNotes, dateReminders, isToday } = getDateInfo(day.dateStr);
            
            return (
              <div
                key={index}
                className={`p-1 border border-black rounded cursor-pointer transition-colors flex flex-col ${
                  isToday
                    ? 'bg-blue-50 border-blue-500'
                    : 'bg-white hover:bg-gray-50'
                } ${
                  selectedDate?.toDateString() === day.date.toDateString() 
                    ? 'ring-2 ring-blue-500' 
                    : ''
                }`}
                onClick={() => setSelectedDate(day.date)}
              >
                <div className="flex justify-between items-center">
                  <div className={`text-xs font-medium ${
                    isToday 
                      ? 'text-blue-600' 
                      : day.isCurrentMonth 
                        ? 'text-black' 
                        : 'text-gray-500'
                  }`}>
                    {day.date.getDate()}
                  </div>
                  <div className="flex">
                    {dateNotes.length > 0 && (
                      <Bookmark className="w-3 h-3 text-green-600" />
                    )}
                  </div>
                </div>
                
                {/* Visual indicators */}
                <div className="mt-0.5 space-y-0.5">
                  {dateNotes.length > 0 && dateNotes.length <= 1 && (
                    <div className="w-full h-1 bg-green-500 rounded-full"></div>
                  )}
                  {dateNotes.length > 1 && (
                    <div className="w-full h-1 bg-green-600 rounded-full"></div>
                  )}
                  {dateReminders.length > 0 && dateReminders.length <= 1 && (
                    <div className="w-full h-1 bg-yellow-500 rounded-full"></div>
                  )}
                  {dateReminders.length > 1 && (
                    <div className="w-full h-1 bg-yellow-600 rounded-full"></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Date Section */}
        <div className="mt-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold flex items-center gap-1 text-black">
              <CalendarIcon className="w-3 h-3" />
              {selectedDate ? selectedDate.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
              }) : 'Select a date'}
            </h3>
            <div className="flex gap-1">
              <button
                onClick={() => setShowNoteModal(true)}
                className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
              >
                <Plus className="w-3 h-3" />
                Note
              </button>
              <button
                onClick={() => setShowReminderModal(true)}
                className="flex items-center gap-1 px-2 py-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700"
              >
                <Bell className="w-3 h-3" />
                Reminder
              </button>
            </div>
          </div>

          {/* Notes & Reminders */}
          <div className="flex gap-2 overflow-x-auto" style={{ maxHeight: '80px' }}>
            {/* Notes */}
            <div className="flex-shrink-0">
              <h4 className="text-xs font-medium text-black mb-1">
                Notes ({selectedDate ? (notes[selectedDate.toISOString().split('T')[0]]?.length || 0) : 0})
              </h4>
              <div className="flex gap-1">
                {selectedDate && notes[selectedDate.toISOString().split('T')[0]]?.slice(0, 3).map(note => (
                  <div key={note.id} className="bg-green-50 border border-green-300 rounded p-1.5 min-w-[120px]">
                    <div className="flex justify-between items-start">
                      <p className="text-xs text-black truncate">{note.text.substring(0, 20)}</p>
                      <button
                        onClick={() => deleteNote(selectedDate.toISOString().split('T')[0], note.id)}
                        className="text-red-600 hover:text-red-800 ml-1"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-gray-600 mt-1">
                      {new Date(note.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                ))}
                {(!selectedDate || !notes[selectedDate.toISOString().split('T')[0]] || notes[selectedDate.toISOString().split('T')[0]].length === 0) && (
                  <div className="text-xs text-gray-600 py-2 px-4">No notes</div>
                )}
              </div>
            </div>

            {/* Reminders */}
            <div className="flex-shrink-0">
              <h4 className="text-xs font-medium text-black mb-1">
                Reminders ({selectedDate ? (reminders[selectedDate.toISOString().split('T')[0]]?.length || 0) : 0})
              </h4>
              <div className="flex gap-1">
                {selectedDate && reminders[selectedDate.toISOString().split('T')[0]]?.slice(0, 3).map(reminder => (
                  <div key={reminder.id} className="bg-yellow-50 border border-yellow-300 rounded p-1.5 min-w-[120px]">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-0.5 mb-0.5">
                          <Clock className="w-2.5 h-2.5 text-yellow-700" />
                          <span className="text-xs font-medium text-black">{reminder.time}</span>
                        </div>
                        <p className="text-xs font-medium text-black truncate">{reminder.title.substring(0, 15)}</p>
                      </div>
                      <button
                        onClick={() => deleteReminder(selectedDate.toISOString().split('T')[0], reminder.id)}
                        className="text-red-600 hover:text-red-800 ml-1"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-gray-600 mt-1">
                      {new Date(reminder.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                ))}
                {(!selectedDate || !reminders[selectedDate.toISOString().split('T')[0]] || reminders[selectedDate.toISOString().split('T')[0]].length === 0) && (
                  <div className="text-xs text-gray-600 py-2 px-4">No reminders</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-black rounded-xl p-4 max-w-sm w-full">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-semibold text-black">Add Note for {selectedDate?.toLocaleDateString()}</h3>
              <button onClick={() => setShowNoteModal(false)} className="text-black hover:text-gray-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Type your note here..."
              rows="3"
              className="w-full p-2 border border-black rounded text-sm mb-2 text-black"
              autoFocus
            />
            <div className="flex justify-end gap-1">
              <button
                onClick={() => setShowNoteModal(false)}
                className="px-2 py-1 border border-black text-xs rounded hover:bg-gray-100 text-black"
              >
                Cancel
              </button>
              <button
                onClick={addNote}
                disabled={!newNote.trim()}
                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 disabled:opacity-50"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-black rounded-xl p-4 max-w-sm w-full">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-semibold text-black">Set Reminder for {selectedDate?.toLocaleDateString()}</h3>
              <button onClick={() => setShowReminderModal(false)} className="text-black hover:text-gray-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              <div>
                <label className="block text-xs font-medium text-black mb-0.5">
                  Title *
                </label>
                <input
                  type="text"
                  value={newReminder.title}
                  onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
                  placeholder="Reminder title"
                  className="w-full p-2 border border-black rounded text-sm text-black"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-black mb-0.5">
                  Time
                </label>
                <input
                  type="time"
                  value={newReminder.time}
                  onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
                  className="w-full p-2 border border-black rounded text-sm text-black"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-black mb-0.5">
                  Description
                </label>
                <textarea
                  value={newReminder.description}
                  onChange={(e) => setNewReminder({...newReminder, description: e.target.value})}
                  placeholder="Additional details..."
                  rows="2"
                  className="w-full p-2 border border-black rounded text-sm text-black"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-1 mt-3">
              <button
                onClick={() => setShowReminderModal(false)}
                className="px-2 py-1 border border-black text-xs rounded hover:bg-gray-100 text-black"
              >
                Cancel
              </button>
              <button
                onClick={addReminder}
                disabled={!newReminder.title.trim()}
                className="px-2 py-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700 disabled:opacity-50"
              >
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;