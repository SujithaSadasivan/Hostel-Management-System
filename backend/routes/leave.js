const express = require('express');
const router = express.Router();
const { sendApprovalEmail } = require('../utils/emailService');

// Store approvals in memory (in real app, use MongoDB)
const approvals = {};

// Send approval email
router.post('/send-approval', async (req, res) => {
  try {
    const { studentName, parentEmail, parentName, leaveDetails } = req.body;
    
    // Generate unique approval ID
    const approvalId = 'APP' + Date.now().toString().slice(-8);
    const approvalLink = `http://localhost:5000/api/leave/approve/${approvalId}`;
    
    // Store approval request
    approvals[approvalId] = {
      studentName,
      parentEmail,
      parentName,
      leaveDetails,
      status: 'pending',
      createdAt: new Date()
    };
    
    // Send email
    const emailSent = await sendApprovalEmail(
      parentEmail,
      parentName,
      studentName,
      leaveDetails,
      approvalLink
    );
    
    if (!emailSent) {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to send email' 
      });
    }
    
    res.json({
      success: true,
      message: 'Approval email sent successfully',
      approvalId,
      approvalLink
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// Parent approves
router.get('/approve/:approvalId', async (req, res) => {
  try {
    const approval = approvals[req.params.approvalId];
    
    if (!approval) {
      return res.send(`
        <html><body style="text-align:center;padding:50px;">
          <h1 style="color:red;">Invalid approval link</h1>
        </body></html>
      `);
    }
    
    approval.status = 'approved';
    approval.approvedAt = new Date();
    
    res.send(`
      <html>
      <body style="text-align:center;padding:50px;font-family:Arial;">
        <div style="background:#10b981;color:white;padding:20px;border-radius:10px;">
          <h1>✅ Leave Approved!</h1>
          <p>You have approved ${approval.studentName}'s hostel leave request.</p>
          <p>Dates: ${approval.leaveDetails.fromDate} to ${approval.leaveDetails.toDate}</p>
          <p>You can close this window.</p>
        </div>
      </body>
      </html>
    `);
    
  } catch (error) {
    res.status(500).send('Error processing approval');
  }
});

// Parent rejects
router.get('/reject/:approvalId', async (req, res) => {
  try {
    const approval = approvals[req.params.approvalId];
    
    if (!approval) {
      return res.send(`
        <html><body style="text-align:center;padding:50px;">
          <h1 style="color:red;">Invalid approval link</h1>
        </body></html>
      `);
    }
    
    approval.status = 'rejected';
    approval.rejectedAt = new Date();
    
    res.send(`
      <html>
      <body style="text-align:center;padding:50px;font-family:Arial;">
        <div style="background:#ef4444;color:white;padding:20px;border-radius:10px;">
          <h1>❌ Leave Rejected</h1>
          <p>You have rejected ${approval.studentName}'s hostel leave request.</p>
          <p>The student has been notified.</p>
          <p>You can close this window.</p>
        </div>
      </body>
      </html>
    `);
    
  } catch (error) {
    res.status(500).send('Error processing rejection');
  }
});

// Check approval status
router.get('/approval-status/:approvalId', async (req, res) => {
  try {
    const approval = approvals[req.params.approvalId];
    
    if (!approval) {
      return res.json({ 
        success: false, 
        message: 'Approval not found' 
      });
    }
    
    res.json({
      success: true,
      status: approval.status,
      approvedAt: approval.approvedAt,
      rejectedAt: approval.rejectedAt
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;