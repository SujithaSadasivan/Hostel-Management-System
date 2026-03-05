// frontend/src/components/LeaveError.jsx
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

const LeaveError = () => {
  const [searchParams] = useSearchParams();
  const message = searchParams.get('message') || 'An error occurred';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-red-100 mb-4">
            <AlertCircle className="w-16 h-16 text-red-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Unable to Process Request
          </h1>
          
          <p className="text-gray-600 mb-4">{message}</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => window.close()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="w-4 h-4" />
            Close Window
          </button>
          
          <p className="text-sm text-gray-500 text-center">
            Contact hostel office: +91 9876543210
          </p>
        </div>
      </div>
    </div>
  );
};

export default LeaveError;