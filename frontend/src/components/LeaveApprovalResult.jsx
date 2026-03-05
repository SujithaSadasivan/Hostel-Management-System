// frontend/src/components/LeaveApprovalResult.jsx
import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Home } from 'lucide-react';

const LeaveApprovalResult = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status');
  const studentName = searchParams.get('student');
  const parentName = searchParams.get('parent');

  const isApproved = status === 'approve';

  useEffect(() => {
    // Auto-close after 5 seconds
    const timer = setTimeout(() => {
      window.close();
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  if (!status) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-800">Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center p-4 rounded-full mb-4 ${isApproved ? 'bg-green-100' : 'bg-red-100'}`}>
            {isApproved ? (
              <CheckCircle className="w-16 h-16 text-green-600" />
            ) : (
              <XCircle className="w-16 h-16 text-red-600" />
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Leave {isApproved ? 'Approved' : 'Rejected'}!
          </h1>
          
          <p className="text-gray-600">
            {isApproved 
              ? `You have approved the leave request for ${studentName}.`
              : `You have rejected the leave request for ${studentName}.`
            }
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="font-medium text-gray-700 mb-2">Details:</p>
            <div className="text-sm space-y-1">
              <p><span className="text-gray-600">Student:</span> <span className="font-medium">{studentName}</span></p>
              <p><span className="text-gray-600">Parent:</span> <span className="font-medium">{parentName}</span></p>
              <p><span className="text-gray-600">Status:</span> 
                <span className={`font-medium ml-2 ${isApproved ? 'text-green-600' : 'text-red-600'}`}>
                  {isApproved ? 'APPROVED' : 'REJECTED'}
                </span>
              </p>
              <p><span className="text-gray-600">Time:</span> <span className="font-medium">{new Date().toLocaleString()}</span></p>
            </div>
          </div>

          <p className="text-sm text-gray-500 text-center">
            The student has been notified of your decision.
            This window will close automatically in a few seconds.
          </p>
          
          <button
            onClick={() => window.close()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="w-4 h-4" />
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaveApprovalResult;