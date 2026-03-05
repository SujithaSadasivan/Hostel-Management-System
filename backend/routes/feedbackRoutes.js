const express = require('express');
const Feedback = require('../models/Feedback');
const router = express.Router();

// ============= USER ROUTES =============

// User submits feedback
router.post('/submit', async (req, res) => {
  try {
    const { userId, userName, userEmail, category, rating, message } = req.body;
    
    if (!userId || !userName || !userEmail || !rating || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const feedback = new Feedback({
      userId,
      userName,
      userEmail,
      category: category || 'general',
      rating: parseInt(rating),
      message: message.trim()
    });

    await feedback.save();

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      feedback
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// User gets their own feedback
router.get('/user/:userId', async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: feedbacks.length,
      feedbacks
    });
  } catch (error) {
    console.error('Error fetching user feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ============= ADMIN ROUTES =============

// Admin gets all feedback
router.get('/admin/all', async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .sort({ createdAt: -1 })
      .limit(100);

    // Get statistics
    const stats = {
      total: feedbacks.length,
      pending: feedbacks.filter(f => f.status === 'pending').length,
      reviewed: feedbacks.filter(f => f.status === 'reviewed').length,
      resolved: feedbacks.filter(f => f.status === 'resolved').length,
      averageRating: feedbacks.length > 0 
        ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
        : 0
    };

    res.json({
      success: true,
      stats,
      feedbacks
    });
  } catch (error) {
    console.error('Error fetching all feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Admin updates feedback status
router.put('/admin/:id/status', async (req, res) => {
  try {
    const { status, adminReply } = req.body;
    
    const updateData = {
      status,
      updatedAt: Date.now()
    };

    if (adminReply) {
      updateData.adminReply = adminReply;
      updateData.repliedAt = Date.now();
      // In real app, set repliedBy from authenticated admin
      updateData.repliedBy = 'admin-id';
    }

    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    res.json({
      success: true,
      message: 'Feedback updated successfully',
      feedback
    });
  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Admin deletes feedback
router.delete('/admin/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get feedback statistics
router.get('/admin/stats', async (req, res) => {
  try {
    const total = await Feedback.countDocuments();
    const pending = await Feedback.countDocuments({ status: 'pending' });
    const reviewed = await Feedback.countDocuments({ status: 'reviewed' });
    const resolved = await Feedback.countDocuments({ status: 'resolved' });
    
    const averageRating = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);

    const categoryStats = await Feedback.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        total,
        pending,
        reviewed,
        resolved,
        averageRating: averageRating[0]?.avgRating?.toFixed(1) || 0,
        categories: categoryStats
      }
    });
  } catch (error) {
    console.error('Error fetching feedback stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;