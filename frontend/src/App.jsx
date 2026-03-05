// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/Authcontext';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import Dashboard from './components/Dashboard';
import AdminLogin from './components/adminlogin';
import AdminRegistration from './components/adminRegistration';
import LeaveApprovalHandler from './components/LeaveApprovalHandler';
import LeaveApprovalResult from './components/LeaveApprovalResult';
import LeaveError from './components/LeaveError';
import AdminDashboard from './components/admin_dashboard/AdminDashboard';
// Import the Profile Page
import ProfilePage from './components/Profiles/ProfilePage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Admin Protected Route Component
const AdminProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  
  return isAuthenticated && isAdmin ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-registration" element={<AdminRegistration />} />
          <Route path="/leave/approve/:approvalId" element={<LeaveApprovalHandler />} />
          <Route path="/leave/approved" element={<LeaveApprovalResult />} />
          <Route path="/leave/error" element={<LeaveError />} />
          
          {/* Protected Routes */}
          <Route 
            path="/dashboard/*" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Profile Route - Protected */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Dashboard - Admin Protected */}
          <Route 
            path="/admin_dashboard/*" 
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } 
          />
          
          {/* Admin Profile Route - Admin Protected */}
          <Route 
            path="/admin/profile" 
            element={
              <AdminProtectedRoute>
                <ProfilePage />
              </AdminProtectedRoute>
            } 
          />
          
          {/* Redirects */}
          <Route path="/" element={<Navigate to="/login" />} />
          
          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;