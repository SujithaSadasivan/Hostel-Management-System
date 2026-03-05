const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  department: {
    type: String,
    enum: [
      'hostel', 
      'academic', 
      'administration', 
      'finance', 
      'security', 
      'facilities', 
      'library', 
      'other',
      // ADD THESE NEW VALUES:
      'electrical',
      'plumbing',
      'furniture',
      'cleaning',
      'internet'
    ],
    default: 'other'
  },
  complaintType: {
    type: String,
    enum: ['urgent', 'general', 'harassment', 'facility', 'academic', 'staff', 'other'],
    default: 'general'
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    trim: true
  },
  evidenceFiles: [{
    filename: String,
    fileUrl: String,
    uploadedAt: Date
  }],
  status: {
    type: String,
    enum: ['pending', 'under_review', 'investigating', 'resolved', 'rejected', 'escalated'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAt: {
    type: Date
  },
  adminComments: [{
    comment: String,
    commentedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    commentedAt: {
      type: Date,
      default: Date.now
    },
    internal: {
      type: Boolean,
      default: false
    }
  }],
  resolutionDetails: {
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date,
    resolutionNotes: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
complaintSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);