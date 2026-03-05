// backend/routes/leaveRoutes.js
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Leave = require('../models/Leave');
const { sendApprovalEmail } = require('../services/emailService');

// Send approval email to parent
router.post('/send-approval', async (req, res) => {
  try {
    const { studentName, studentEmail, parentEmail, parentName, leaveDetails } = req.body;
    
    // Generate unique approval ID
    const approvalId = uuidv4();
    
    // Create leave application
    const leaveApplication = new Leave({
      studentId: 'STU001', // Get from auth in real app
      studentName,
      studentEmail,
      ...leaveDetails,
      parentApproval: {
        approver: req.body.parentApprover || 'father',
        parentName,
        parentEmail,
        status: 'pending',
        approvalId,
        sentAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      },
      applicationStatus: 'pending_parent'
    });
    
    await leaveApplication.save();
    
    // Generate approval link - POINT TO FRONTEND
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const approvalLink = `${frontendUrl}/leave/approve/${approvalId}`;
    
    // Send email
    const emailResult = await sendApprovalEmail(
      parentEmail,
      parentName,
      studentName,
      approvalLink,
      leaveDetails
    );
    
    if (emailResult.success) {
      res.status(200).json({
        success: true,
        message: `Approval email sent successfully to ${parentEmail}`,
        approvalId: approvalId,
        approvalLink: approvalLink,
        parentEmail: parentEmail,
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send email',
        error: emailResult.error,
        approvalLink: approvalLink,
        note: 'You can manually send this link to parent'
      });
    }
    
  } catch (error) {
    console.error('Error sending approval:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Parent approval endpoint - REDIRECT TO FRONTEND
router.get('/approve/:approvalId', async (req, res) => {
  try {
    const { approvalId } = req.params;
    const action = req.query.action; // 'approve' or 'reject'
    
    const leaveApplication = await Leave.findOne({ 
      'parentApproval.approvalId': approvalId 
    });
    
    if (!leaveApplication) {
      // Redirect to frontend error page
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/leave/error?message=Leave%20application%20not%20found`);
    }
    
    // Check if expired
    if (new Date() > leaveApplication.parentApproval.expiresAt) {
      leaveApplication.parentApproval.status = 'expired';
      leaveApplication.applicationStatus = 'rejected';
      await leaveApplication.save();
      
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/leave/error?message=Approval%20link%20has%20expired`);
    }
    const approvalLink = `${frontendUrl}/leave/approve/${approvalId}`;
    // Update based on action
    if (action === 'approve') {
      leaveApplication.parentApproval.status = 'approved';
      leaveApplication.parentApproval.approvedAt = new Date();
      leaveApplication.applicationStatus = 'pending_warden';
    } else if (action === 'reject') {
      leaveApplication.parentApproval.status = 'rejected';
      leaveApplication.parentApproval.rejectedAt = new Date();
      leaveApplication.applicationStatus = 'parent_rejected';
    }
    
    await leaveApplication.save();
    
    console.log(`✅ Parent ${action}ed leave for ${leaveApplication.studentName}`);
    
    // REDIRECT TO FRONTEND SUCCESS PAGE
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(
      `${frontendUrl}/leave/approved?status=${action}&student=${encodeURIComponent(leaveApplication.studentName)}&parent=${encodeURIComponent(leaveApplication.parentApproval.parentName)}`
    );
    
  } catch (error) {
    console.error('Approval error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/leave/error?message=Server%20error`);
  }
});

// Check approval status
router.get('/approval-status/:approvalId', async (req, res) => {
  try {
    const { approvalId } = req.params;
    
    const leaveApplication = await Leave.findOne({ 
      'parentApproval.approvalId': approvalId 
    }).select('parentApproval.status parentApproval.parentName applicationStatus');
    
    if (!leaveApplication) {
      return res.status(404).json({
        success: false,
        message: 'Leave application not found'
      });
    }
    
    res.json({
      success: true,
      status: leaveApplication.parentApproval.status,
      parentName: leaveApplication.parentApproval.parentName,
      applicationStatus: leaveApplication.applicationStatus,
      studentName: leaveApplication.studentName
    });
    
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Submit final leave application (after parent approval)
router.post('/submit', async (req, res) => {
  try {
    const { approvalId, studentId } = req.body;
    
    const leaveApplication = await Leave.findOne({ 
      'parentApproval.approvalId': approvalId,
      studentId: studentId || 'STU001'
    });
    
    if (!leaveApplication) {
      return res.status(404).json({
        success: false,
        message: 'Leave application not found'
      });
    }
    
    if (leaveApplication.parentApproval.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Parent approval required before submission'
      });
    }
    
    // Update status to pending warden approval
    leaveApplication.applicationStatus = 'pending_warden';
    leaveApplication.updatedAt = new Date();
    
    await leaveApplication.save();
    
    res.json({
      success: true,
      message: 'Leave application submitted successfully',
      applicationId: leaveApplication._id,
      nextStep: 'Awaiting warden approval',
      studentName: leaveApplication.studentName
    });
    
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;