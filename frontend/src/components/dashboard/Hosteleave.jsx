import React, { useState } from 'react';
import { 
  Calendar, MapPin, Clock, FileText, Send, User, 
  Mail, CheckCircle, XCircle, Loader, Mail as MailIcon 
} from 'lucide-react';
import axios from 'axios';

const HostelLeave = () => {
  const [formData, setFormData] = useState({
    // Leave Details
    fromDate: '',
    fromTime: '',
    toDate: '',
    toTime: '',
    reason: '',
    destination: '',
    emergencyContact: '',
    
    // Parent Info
    parentApproval: {
      approver: '', // 'mother' or 'father'
      parentName: '',
      parentEmail: '',
      status: 'pending', // 'pending', 'approved', 'rejected'
      approvalId: '', // Unique ID for tracking
      sentAt: null
    }
  });

  const [loading, setLoading] = useState(false);
  const [approvalSent, setApprovalSent] = useState(false);
  const [checkingApproval, setCheckingApproval] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Function to send approval email
  const sendApprovalEmail = async () => {
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/leave/send-approval', {
        studentName: 'John Doe', // Get from auth
        studentEmail: 'john@college.edu',
        parentEmail: formData.parentApproval.parentEmail,
        parentName: formData.parentApproval.parentName,
        parentApprover: formData.parentApproval.approver,
        leaveDetails: {
          fromDate: formData.fromDate,
          fromTime: formData.fromTime,
          toDate: formData.toDate,
          toTime: formData.toTime,
          destination: formData.destination,
          reason: formData.reason,
          emergencyContact: formData.emergencyContact
        }
      });

      if (response.data.success) {
        setFormData(prev => ({
          ...prev,
          parentApproval: {
            ...prev.parentApproval,
            approvalId: response.data.approvalId,
            sentAt: new Date(),
            status: 'pending'
          }
        }));
        setApprovalSent(true);
        
        alert(`✅ Approval email sent to ${formData.parentApproval.parentEmail}`);
        
      } else {
        alert(`⚠️ Email sending failed: ${response.data.error}`);
      }
    } catch (error) {
      alert('Connection error. Please check if backend is running.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Function to check approval status
  const checkApprovalStatus = async () => {
    if (!formData.parentApproval.approvalId) return;
    
    setCheckingApproval(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/leave/approval-status/${formData.parentApproval.approvalId}`);
      
      if (response.data.success) {
        const newStatus = response.data.status;
        setFormData(prev => ({
          ...prev,
          parentApproval: { ...prev.parentApproval, status: newStatus }
        }));
        
        if (newStatus === 'approved') {
          alert(`✅ Parent (${response.data.parentName}) has approved your leave request!`);
        } else if (newStatus === 'rejected') {
          alert(`❌ Parent (${response.data.parentName}) has rejected your leave request.`);
        } else if (newStatus === 'expired') {
          alert('⏰ Approval link has expired. Please send a new approval request.');
        } else if (newStatus === 'pending') {
          alert('⏳ Parent hasn\'t responded yet. Please check again later.');
        }
      }
    } catch (error) {
      console.error('Error checking status:', error);
      alert('Error checking approval status');
    } finally {
      setCheckingApproval(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.fromDate || !formData.fromTime || !formData.toDate || !formData.toTime) {
      alert('Please fill in all date and time fields!');
      return;
    }
    
    if (formData.parentApproval.status !== 'approved') {
      alert('Please wait for parent approval before submitting!');
      return;
    }
    
    setSubmitting(true);
    
    // Submit the leave application
    try {
      const response = await axios.post('http://localhost:5000/api/leave/submit', {
        approvalId: formData.parentApproval.approvalId,
        studentId: 'STU001' // In real app, get from auth
      });
      
      if (response.data.success) {
        alert(`✅ Leave application submitted successfully!\nApplication ID: ${response.data.applicationId}`);
        // Reset form
        setFormData({
          fromDate: '',
          fromTime: '',
          toDate: '',
          toTime: '',
          reason: '',
          destination: '',
          emergencyContact: '',
          parentApproval: {
            approver: '',
            parentName: '',
            parentEmail: '',
            status: 'pending',
            approvalId: '',
            sentAt: null
          }
        });
        setApprovalSent(false);
      }
    } catch (error) {
      alert(`Error submitting application: ${error.response?.data?.message || error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-black p-3">
        <h2 className="text-lg font-bold text-black flex items-center gap-1.5">
          <FileText className="w-4 h-4" />
          Hostel Leave Application
        </h2>
        <p className="text-xs text-gray-600 mt-0.5">Apply for hostel leave with parent approval</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-3">
        <form onSubmit={handleSubmit} className="space-y-3 h-[calc(100vh-120px)] overflow-y-auto pr-1">
          {/* Leave Details Section */}
          <div className="border border-black rounded p-2.5">
            <h3 className="text-sm font-semibold text-black mb-2">Leave Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {/* From Date */}
              <div>
                <label className="block text-xs font-medium text-black mb-1">
                  From Date *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="date"
                    required
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-black rounded"
                    value={formData.fromDate}
                    onChange={(e) => setFormData({...formData, fromDate: e.target.value})}
                  />
                </div>
              </div>

              {/* From Time */}
              <div>
                <label className="block text-xs font-medium text-black mb-1">
                  From Time *
                </label>
                <div className="relative">
                  <Clock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="time"
                    required
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-black rounded"
                    value={formData.fromTime}
                    onChange={(e) => setFormData({...formData, fromTime: e.target.value})}
                  />
                </div>
              </div>

              {/* To Date */}
              <div>
                <label className="block text-xs font-medium text-black mb-1">
                  To Date *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="date"
                    required
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-black rounded"
                    value={formData.toDate}
                    onChange={(e) => setFormData({...formData, toDate: e.target.value})}
                  />
                </div>
              </div>

              {/* To Time */}
              <div>
                <label className="block text-xs font-medium text-black mb-1">
                  To Time *
                </label>
                <div className="relative">
                  <Clock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="time"
                    required
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-black rounded"
                    value={formData.toTime}
                    onChange={(e) => setFormData({...formData, toTime: e.target.value})}
                  />
                </div>
              </div>

             
              {/* Emergency Contact */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-black mb-1">
                  Emergency Contact *
                </label>
                <div className="relative">
                  <Clock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="tel"
                    required
                    placeholder="Emergency phone number"
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-black rounded"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-black mb-1">
                  Reason for Leave *
                </label>
                <textarea
                  required
                  rows="2"
                  placeholder="Please provide details..."
                  className="w-full px-2 py-1.5 text-xs border border-black rounded"
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Parent Approval Section */}
          <div className="border border-black rounded p-2.5">
            <h3 className="text-sm font-semibold text-black mb-2 flex items-center gap-1.5">
              <MailIcon className="w-3 h-3" />
              Parent Email Approval
            </h3>

            {/* Step 1: Enter Parent Details */}
            {!approvalSent ? (
              <div className="bg-blue-50 border border-blue-300 rounded p-2">
                <h4 className="text-xs font-medium text-gray-800 mb-2">
                  We'll send an email to parent for approval
                </h4>
                
                <div className="space-y-2">
                  {/* Parent Selection */}
                  <div>
                    <label className="block text-xs font-medium text-black mb-1">
                      Which parent will approve? *
                    </label>
                    <div className="flex gap-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="parent"
                          value="mother"
                          checked={formData.parentApproval.approver === 'mother'}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            parentApproval: { ...prev.parentApproval, approver: e.target.value }
                          }))}
                          className="h-3 w-3 text-blue-600"
                        />
                        <span className="ml-1 text-xs">Mother</span>
                      </label>
                      
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="parent"
                          value="father"
                          checked={formData.parentApproval.approver === 'father'}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            parentApproval: { ...prev.parentApproval, approver: e.target.value }
                          }))}
                          className="h-3 w-3 text-blue-600"
                        />
                        <span className="ml-1 text-xs">Father</span>
                      </label>
                    </div>
                  </div>

                  {/* Parent Details */}
                  <div className="space-y-1.5">
                    <div>
                      <label className="block text-xs font-medium text-black mb-0.5">
                        Parent Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <input
                          type="text"
                          required
                          placeholder="Full name of parent"
                          className="w-full pl-6 pr-2 py-1 text-xs border border-black rounded"
                          value={formData.parentApproval.parentName}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            parentApproval: { ...prev.parentApproval, parentName: e.target.value }
                          }))}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-black mb-0.5">
                        Parent Email *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <input
                          type="email"
                          required
                          placeholder="parent@example.com"
                          className="w-full pl-6 pr-2 py-1 text-xs border border-black rounded"
                          value={formData.parentApproval.parentEmail}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            parentApproval: { ...prev.parentApproval, parentEmail: e.target.value }
                          }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Send Button */}
                  <button
                    type="button"
                    onClick={sendApprovalEmail}
                    disabled={loading || !formData.parentApproval.approver || !formData.parentApproval.parentEmail}
                    className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-3 h-3 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <MailIcon className="w-3 h-3" />
                        Send Approval Email
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Step 2: Approval Sent - Waiting */
              <div className={`border rounded p-2 ${
                formData.parentApproval.status === 'approved' 
                  ? 'bg-green-50 border-green-300' 
                  : formData.parentApproval.status === 'rejected'
                  ? 'bg-red-50 border-red-300'
                  : 'bg-yellow-50 border-yellow-300'
              }`}>
                <div className="flex items-start gap-2">
                  {formData.parentApproval.status === 'approved' ? (
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  ) : formData.parentApproval.status === 'rejected' ? (
                    <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  ) : (
                    <MailIcon className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                  )}
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-medium text-black mb-0.5">
                          {formData.parentApproval.status === 'approved' ? '✅ Approved!' :
                           formData.parentApproval.status === 'rejected' ? '❌ Rejected!' :
                           '📧 Email Sent!'}
                        </p>
                        <p className="text-xs text-gray-600">
                          {formData.parentApproval.status === 'approved' 
                            ? `${formData.parentApproval.parentName} has approved`
                            : formData.parentApproval.status === 'rejected'
                            ? `${formData.parentApproval.parentName} has rejected`
                            : `Sent to ${formData.parentApproval.parentEmail}`
                          }
                        </p>
                      </div>
                      
                      {formData.parentApproval.status === 'pending' && (
                        <button
                          type="button"
                          onClick={checkApprovalStatus}
                          disabled={checkingApproval}
                          className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded hover:bg-blue-200 disabled:opacity-50"
                        >
                          {checkingApproval ? (
                            <Loader className="w-2.5 h-2.5 animate-spin" />
                          ) : (
                            <MailIcon className="w-2.5 h-2.5" />
                          )}
                          Check
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-between items-center pt-2 border-t border-gray-300">
            <div>
              {formData.parentApproval.status === 'approved' ? (
                <div className="flex items-center gap-1 text-green-700 text-xs">
                  <CheckCircle className="w-3 h-3" />
                  <span>Parent approved ✓</span>
                </div>
              ) : formData.parentApproval.status === 'pending' ? (
                <div className="flex items-center gap-1 text-yellow-700 text-xs">
                  <MailIcon className="w-3 h-3" />
                  <span>Waiting for approval....</span>
                </div>
              ) : formData.parentApproval.status === 'rejected' ? (
                <div className="flex items-center gap-1 text-red-700 text-xs">
                  <XCircle className="w-3 h-3" />
                  <span>Parent rejected</span>
                </div>
              ) : (
                <span className="text-xs text-gray-600">Parent approval required</span>
              )}
            </div>
            
            <button
              type="submit"
              disabled={formData.parentApproval.status !== 'approved' || submitting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader className="w-3 h-3 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HostelLeave;