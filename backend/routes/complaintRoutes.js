const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');

// ==================== PUBLIC ENDPOINTS (NO AUTH) ====================

// Test endpoint to verify API is working
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Complaints API is working!',
    endpoints: {
      submitComplaint: 'POST /api/complaints',
      getUserComplaints: 'GET /api/complaints/user/:userId',
      test: 'GET /api/complaints/test'
    }
  });
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Complaints API is healthy',
    timestamp: new Date().toISOString(),
    mongoConnected: true // You can add MongoDB connection check here
  });
});

// PUBLIC: Submit a complaint (NO AUTH REQUIRED)
router.post('/', async (req, res) => {
  try {
    console.log('📥 Received complaint:', req.body);
    
    const { 
      title, 
      department, 
      description, 
      priority = 'medium',
      location = 'Hostel',
      userId,
      userName = 'Anonymous',
      userEmail = 'user@example.com'
    } = req.body;
    
    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }
    
    if (!department) {
      return res.status(400).json({
        success: false,
        error: 'Department/category is required'
      });
    }
    
    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Description is required'
      });
    }
    
    // Map priority to complaintType
    let complaintType = 'general';
    if (priority === 'high') complaintType = 'urgent';
    if (priority === 'critical') complaintType = 'urgent';
    
    // Create complaint object
    const complaintData = {
      title: title.trim(),
      department: department,
      complaintType: complaintType,
      description: description.trim(),
      priority: priority,
      location: location,
      userId: userId || `user-${Date.now()}`,
      userName: userName,
      userEmail: userEmail,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('📝 Creating complaint:', complaintData);
    
    // Save to MongoDB
    const complaint = new Complaint(complaintData);
    const savedComplaint = await complaint.save();
    
    console.log('✅ Complaint saved to MongoDB. ID:', savedComplaint._id);
    
    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaintId: savedComplaint._id,
      _id: savedComplaint._id,
      complaint: {
        id: savedComplaint._id,
        title: savedComplaint.title,
        department: savedComplaint.department,
        status: savedComplaint.status,
        createdAt: savedComplaint.createdAt,
        priority: savedComplaint.priority
      }
    });
    
  } catch (error) {
    console.error('❌ Error saving complaint:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate entry found'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// PUBLIC: Get complaints by user ID
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const complaints = await Complaint.find({ userId: userId })
      .sort({ createdAt: -1 })
      .select('-adminComments.internal -__v');
    
    res.json({
      success: true,
      complaints: complaints,
      count: complaints.length
    });
    
  } catch (error) {
    console.error('Error fetching user complaints:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUBLIC: Get complaint by ID
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .select('-adminComments.internal -__v');
    
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'Complaint not found'
      });
    }
    
    res.json({
      success: true,
      complaint: complaint
    });
    
  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== ADMIN ENDPOINTS (WITH AUTH) ====================

// Get all complaints (Admin - with auth)
router.get('/admin/all', async (req, res) => {
  try {
    const { status, department, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (department) filter.department = department;

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Complaint.countDocuments(filter);

    res.json({
      success: true,
      complaints,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching complaints for admin:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update complaint status (Admin)
router.put('/admin/update-status/:id', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const updateData = { status, updatedAt: new Date() };

    if (status === 'resolved') {
      updateData['resolutionDetails.resolvedAt'] = new Date();
      updateData['resolutionDetails.resolutionNotes'] = notes || 'Resolved by admin';
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    res.json({
      success: true,
      message: 'Complaint status updated',
      complaint
    });
  } catch (error) {
    console.error('Error updating complaint status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add admin comment (Admin)
router.post('/admin/comment/:id', async (req, res) => {
  try {
    const { comment, internal = false } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    complaint.adminComments.push({
      comment: comment,
      commentedAt: new Date(),
      internal: internal
    });

    await complaint.save();

    res.json({
      success: true,
      message: 'Comment added successfully'
    });
  } catch (error) {
    console.error('Error adding admin comment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get dashboard stats (Admin)
router.get('/admin/stats', async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: 'pending' });
    const resolved = await Complaint.countDocuments({ status: 'resolved' });

    res.json({
      success: true,
      stats: {
        total,
        pending,
        resolved,
        byStatus: stats,
        byDepartment: await Complaint.aggregate([
          { $group: { _id: '$department', count: { $sum: 1 } } }
        ]),
        byPriority: await Complaint.aggregate([
          { $group: { _id: '$priority', count: { $sum: 1 } } }
        ])
      }
    });
  } catch (error) {
    console.error('Error fetching complaint stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;