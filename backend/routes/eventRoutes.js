const express = require('express');
const Event = require('../models/Event');
const User = require('../models/User');
const router = express.Router();

// ============= ADMIN ROUTES =============

// Admin creates new event - NO AUTH
router.post('/admin/create', async (req, res) => {
  try {
    console.log('Creating event with data:', req.body);

    const event = new Event({
      ...req.body,
      createdBy: '65d4f8a9c8b9e123456789ab', // Mock admin ID
      isApproved: true,
      approvedBy: '65d4f8a9c8b9e123456789ab'
    });

    await event.save();
    
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event: event
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Get all events for admin dashboard - NO AUTH
router.get('/admin/all', async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ date: 1, createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Admin updates event - NO AUTH
router.put('/admin/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    res.json({
      success: true,
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Admin deletes event - NO AUTH
router.delete('/admin/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// ============= USER/STUDENT ROUTES =============

// Get all approved events for students
router.get('/student/all', async (req, res) => {
  try {
    const events = await Event.find({ 
      isApproved: true,
      status: { $in: ['upcoming', 'ongoing'] }
    })
    .sort({ date: 1 })
    .limit(50);

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Error fetching student events:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Student registers for an event
// Student registers for an event - FIXED VERSION
router.post('/student/:id/register', async (req, res) => {
  try {
    console.log('🔄 Registration request received');
    console.log('Event ID:', req.params.id);
    console.log('User data:', req.body);
    
    // Find the event
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    // Check if event is approved
    if (!event.isApproved) {
      return res.status(400).json({ 
        success: false, 
        message: 'Event is not approved yet' 
      });
    }

    // Check if event is upcoming
    if (event.status !== 'upcoming') {
      return res.status(400).json({ 
        success: false, 
        message: 'Registration is closed for this event' 
      });
    }

    // Get user data from request
    const { userId, userName, userEmail } = req.body;
    
    if (!userId || !userName || !userEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user information'
      });
    }

    // Create user object
    const userData = {
      userId: userId,
      name: userName,
      email: userEmail,
      rollNumber: req.body.userRollNumber || '',
      department: req.body.userDepartment || '',
      course: req.body.userCourse || '',
      phone: req.body.userPhone || '',
      registeredAt: new Date()
    };

    // Check if already registered
    const isAlreadyRegistered = event.participants.some(
      participant => participant.userId === userId
    );
    
    if (isAlreadyRegistered) {
      return res.status(400).json({ 
        success: false, 
        message: 'Already registered for this event' 
      });
    }

    // Check max participants
    if (event.maxParticipants > 0 && 
        event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ 
        success: false, 
        message: 'Event is full' 
      });
    }

    // Add user to participants
    event.participants.push(userData);
    
    // Save the event
    await event.save();
    
    console.log('✅ Registration successful!');

    res.json({
      success: true,
      message: `Successfully registered for "${event.title}"`,
      participantsCount: event.participants.length,
      maxParticipants: event.maxParticipants,
      userData: userData
    });
    
  } catch (error) {
    console.error('🔥 ERROR in registration:', error);
    
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + error.message
    });
  }
});
// Get participants for a specific event
router.get('/:id/participants', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).select('participants title date location');
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    res.json({
      success: true,
      count: event.participants.length,
      participants: event.participants,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location
    });
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;