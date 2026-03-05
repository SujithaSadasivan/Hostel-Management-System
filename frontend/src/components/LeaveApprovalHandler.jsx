// frontend/src/components/LeaveApprovalHandler.jsx
import React, { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';

const LeaveApprovalHandler = () => {
  const { approvalId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const action = searchParams.get('action');

  useEffect(() => {
    if (approvalId) {
      // Redirect to backend which will process and then redirect to frontend
      const backendUrl = `http://localhost:5000/api/leave/approve/${approvalId}?action=${action || 'approve'}`;
      window.location.href = backendUrl;
    } else {
      navigate('/leave/error?message=Invalid%20approval%20link');
    }
  }, [approvalId, action, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-bold text-gray-800">Processing Approval...</h2>
        <p className="text-gray-600">Redirecting to approval page...</p>
      </div>
    </div>
  );
};

export default LeaveApprovalHandler;