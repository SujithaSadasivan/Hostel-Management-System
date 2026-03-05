const nodemailer = require('nodenv/emailer');
require('dotenv').config();

// Create transporter using Gmail (FREE)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Your Gmail
    pass: process.env.EMAIL_PASS  // App password (NOT regular password)
  }
});

// Function to send approval email
const sendApprovalEmail = async (to, parentName, studentName, leaveDetails, approvalLink) => {
  const approveLink = `${approvalLink}/approve`;
  const rejectLink = `${approvalLink}/reject`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .details { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 24px; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; }
        .approve { background: #10b981; }
        .reject { background: #ef4444; margin-left: 10px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>🏫 Hostel Leave Approval Required</h2>
        </div>
        <div class="content">
          <p>Dear ${parentName},</p>
          <p>Your child <strong>${studentName}</strong> has requested hostel leave and needs your approval.</p>
          
          <div class="details">
            <h3>Leave Details:</h3>
            <p><strong>📅 Dates:</strong> ${leaveDetails.fromDate} to ${leaveDetails.toDate}</p>
            <p><strong>📍 Destination:</strong> ${leaveDetails.destination}</p>
            <p><strong>🚗 Mode of Travel:</strong> ${leaveDetails.modeOfTravel}</p>
            <p><strong>📝 Reason:</strong> ${leaveDetails.reason}</p>
            <p><strong>📞 Emergency Contact:</strong> ${leaveDetails.emergencyContact}</p>
          </div>
          
          <p>Please click one of the buttons below to approve or reject this leave request:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${approveLink}" class="button approve">✅ Approve Leave</a>
            <a href="${rejectLink}" class="button reject">❌ Reject Leave</a>
          </div>
          
          <p>This approval link will expire in 24 hours.</p>
          
          <div class="footer">
            <p>This is an automated message from Hostel Management System.</p>
            <p>If you have any questions, please contact the hostel office.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Hostel Management" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: `Hostel Leave Approval Required - ${studentName}`,
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Approval email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Email error:', error);
    return false;
  }
};

module.exports = { sendApprovalEmail };