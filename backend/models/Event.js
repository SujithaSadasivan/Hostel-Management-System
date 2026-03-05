const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Event title is required'] 
  },
  description: { 
    type: String, 
    required: [true, 'Event description is required'] 
  },
  date: { 
    type: Date, 
    required: [true, 'Event date is required'] 
  },
  time: { 
    type: String, 
    required: [true, 'Event time is required'] 
  },
  location: { 
    type: String, 
    required: [true, 'Event location is required'] 
  },
  category: {
    type: String,
    enum: ['academic', 'cultural', 'sports', 'workshop', 'seminar', 'other'],
    default: 'other'
  },
  imageUrl: { 
    type: String, 
    default: '' 
  },
  maxParticipants: { 
    type: Number, 
    default: 0,
    min: 0 
  },
  status: { 
    type: String, 
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming' 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  
  // ✅ CHANGED: Store user OBJECTS, not references
  participants: [{
    userId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    rollNumber: { type: String, default: '' },
    department: { type: String, default: '' },
    course: { type: String, default: '' },
    phone: { type: String, default: '' },
    registeredAt: { type: Date, default: Date.now }
  }],
  
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  isApproved: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

eventSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Event', eventSchema);