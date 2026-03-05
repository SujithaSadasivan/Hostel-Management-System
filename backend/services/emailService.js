// backend/services/emailService.js
const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter with Gmail
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: false // For development only
    }
  });
};

const sendApprovalEmail = async (parentEmail, parentName, studentName, approvalLink, leaveDetails) => {
  try {
    console.log('📧 Attempting to send email to:', parentEmail);
    
    const transporter = createTransporter();
    
    // Verify connection configuration
    await transporter.verify();
    console.log('✅ SMTP connection verified');
    
    // FIXED: Create proper approve/reject links
    const approveLink = `${approvalLink}?action=approve`;
    const rejectLink = `${approvalLink}?action=reject`;
    
    const mailOptions = {
      from: `"College Hostel System" <${process.env.SMTP_USER}>`,
      to: parentEmail,
      replyTo: process.env.SMTP_USER,
      subject: `URGENT: Leave Approval Required for ${studentName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .leave-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
            .button-container { text-align: center; margin: 30px 0; }
            .approve-btn, .reject-btn { 
              display: inline-block; 
              padding: 15px 30px; 
              margin: 10px; 
              color: white; 
              text-decoration: none; 
              border-radius: 8px; 
              font-weight: bold; 
              font-size: 16px;
            }
            .approve-btn { background: #10b981; }
            .reject-btn { background: #ef4444; }
            .footer { background: #1f2937; color: white; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
            .info-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            .info-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
            .info-table tr:last-child td { border-bottom: none; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Hostel Leave Approval Request</h1>
              <p>Dr. Mahalingam College of Engineering and Technology</p>
            </div>
            
            <div class="content">
              <p>Dear ${parentName},</p>
              
              <p>Your child <strong>${studentName}</strong> has requested permission for hostel leave and requires your approval.</p>
              
              <div class="leave-details">
                <h3 style="color: #1f2937; margin-top: 0;">Leave Details</h3>
                <table class="info-table">
                  <tr>
                    <td style="color: #6b7280; width: 40%;">Student Name:</td>
                    <td><strong>${studentName}</strong></td>
                  </tr>
                  <tr>
                    <td style="color: #6b7280;">From Date:</td>
                    <td><strong>${new Date(leaveDetails.fromDate).toDateString()}</strong></td>
                  </tr>
                  <tr>
                    <td style="color: #6b7280;">To Date:</td>
                    <td><strong>${new Date(leaveDetails.toDate).toDateString()}</strong></td>
                  </tr>
                  <tr>
                    <td style="color: #6b7280;">Destination:</td>
                    <td><strong>${leaveDetails.destination}</strong></td>
                  </tr>
                  <tr>
                    <td style="color: #6b7280;">Reason:</td>
                    <td>${leaveDetails.reason}</td>
                  </tr>
                  <tr>
                    <td style="color: #6b7280;">Emergency Contact:</td>
                    <td>${leaveDetails.emergencyContact}</td>
                  </tr>
                </table>
              </div>
              
              <div class="button-container">
                <p style="color: #6b7280; margin-bottom: 20px;">Please click one of the buttons below:</p>
                
                <!-- FIXED: Updated href with proper query parameters -->
                <a href="${approveLink}" class="approve-btn">✅ APPROVE LEAVE</a>
                <a href="${rejectLink}" class="reject-btn">❌ REJECT LEAVE</a>
                
                <p style="color: #9ca3af; font-size: 14px; margin-top: 20px;">
                  Or copy this link: <br>
                  <span style="color: #6b7280; background: #f3f4f6; padding: 8px 12px; border-radius: 6px; display: inline-block; margin-top: 5px; font-family: monospace;">
                    ${approvalLink}
                  </span>
                </p>
                
                <div style="font-size: 12px; color: #6b7280; margin-top: 15px;">
                  <p><strong>Quick Links:</strong></p>
                  <p>Approve: <a href="${approveLink}" style="color: #10b981;">${approveLink}</a></p>
                  <p>Reject: <a href="${rejectLink}" style="color: #ef4444;">${rejectLink}</a></p>
                </div>
              </div>
              
              <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; color: #9ca3af; font-size: 14px;">
                <p><strong>Important Notes:</strong></p>
                <ul>
                  <li>This approval link will expire in 24 hours</li>
                  <li>If you didn't request this, please ignore this email</li>
                  <li>For any queries, contact hostel office: +91 9876543210</li>
                </ul>
              </div>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} Dr. Mahalingam College Hostel Management System</p>
              <p>This is an automated email. Please do not reply directly to this message.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `Dear ${parentName},

Your child ${studentName} has requested hostel leave from ${leaveDetails.fromDate} to ${leaveDetails.toDate}.

Leave Details:
- Destination: ${leaveDetails.destination}
- Reason: ${leaveDetails.reason}
- Emergency Contact: ${leaveDetails.emergencyContact}

APPROVE the leave: ${approveLink}
REJECT the leave: ${rejectLink}

Main link: ${approvalLink}

This link expires in 24 hours.

For queries, contact hostel office: +91 9876543210

College Hostel Office`
    };

    console.log('📨 Sending email...');
    console.log('Approve Link:', approveLink);
    console.log('Reject Link:', rejectLink);
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    
    return {
      success: true,
      messageId: info.messageId,
      approvalLink: approvalLink,
      approveLink: approveLink,
      rejectLink: rejectLink,
      message: 'Email sent successfully to parent'
    };
    
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    console.error('Full error:', error);
    
    return {
      success: false,
      error: error.message,
      message: 'Failed to send email. Please check SMTP configuration.'
    };
  }
};

module.exports = { sendApprovalEmail };