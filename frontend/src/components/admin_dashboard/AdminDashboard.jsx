import React, { useState } from "react";
import { useAuth } from "../../context/Authcontext";
import { Link } from "react-router-dom"; // ADD THIS IMPORT

import {
  LogOut,
  Home,
  Users,
  Calendar,
  AlertTriangle,
  MessageSquare,
  FileText,
  CreditCard,
  Settings,
  Menu,
  X,
  User,
  BarChart3,
  Bell,
  Building,
} from "lucide-react";
// Import admin components (you'll create these)
import AdminOverview from "./AdminOverview";
import UserManagement from "./UserManagement";
import LeaveManagement from "./LeaveManagement";
import EmergencyManagement from "./EmergencyManagement";
import ComplaintsManagement from "./ComplaintsManagement";
import FeedbackAdmin from "./FeedbackAdmin";
//import PaymentsAdmin from "./PaymentsAdmin";
import EventsAdmin from "./EventsAdmin";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const adminMenuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: BarChart3 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'leaves', label: 'Leave Management', icon: FileText },
    { id: 'emergency', label: 'Emergency Cases', icon: AlertTriangle },
    { id: 'complaints', label: 'Complaints', icon: FileText },
    { id: 'feedback', label: 'Feedback System', icon: MessageSquare },
    //{ id: 'payments', label: 'Payments & Finance', icon: CreditCard },
    { id: 'events', label: 'Events & Calendar', icon: Calendar },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <AdminOverview />;
      case 'users':
        return <UserManagement />;
      case 'leaves':
        return <LeaveManagement />;
      case 'emergency':
        return <EmergencyManagement />;
      case 'complaints':
        return <ComplaintsManagement />;
      case 'feedback':
        return <FeedbackAdmin />;
      //case 'payments':
       // return <PaymentsAdmin />;
      case 'events':
        return <EventsAdmin />;
      default:
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome, Admin {user?.name}!</h2>
            <p className="text-gray-600">Select a section from the sidebar to manage the system.</p>
          </div>
        );
    }
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Top Navigation - Same as before */}
      <div className="bg-white shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="ml-4 flex items-center space-x-5">
                <div className="ml-4 flex items-center">
                  {/* Image Container */}
                  <div className="relative overflow-hidden w-72 h-20 flex items-center">
                    <div className="flex animate-slide space-x-10">
                      <img 
                        src="https://www.greatplacetowork.in/great/api/assets/uploads/11756/logo/logo.jpeg" 
                        alt="College Logo" 
                        className="h-16 w-16 object-contain"
                      />
                      <img 
                        src="https://tse3.mm.bing.net/th/id/OIP.IfH5ur0C_HNSJabA89hAmwAAAA?pid=Api&h=220&P=0" 
                        alt="Second Logo" 
                        className="h-16 w-16 object-contain"
                      />
                      <img 
                        src="https://drmcet.ac.in/wp-content/uploads/2025/03/AICTE.png" 
                        alt="Third Logo" 
                        className="h-16 w-16 object-contain bg-white p-1"
                      />
                      <img 
                        src="https://tse3.mm.bing.net/th/id/OIP._q37xSkoaRN57tRdaj0_oAHaEt?pid=Api&h=220&P=0" 
                        alt="Fourth Logo" 
                        className="h-16 w-16 object-contain"
                      />
                      <img 
                        src="https://tse2.mm.bing.net/th/id/OIP.xdLLSg7H0g-eqI5appuvfwHaCS?pid=Api&h=220&P=0" 
                        alt="Fifth Logo" 
                        className="h-16 w-16 object-contain"
                      />
                    </div>
                  </div>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-800">
                  Dr.Mahalingam College of Engineering and Technology 
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* PROFILE BUTTON - ADDED HERE */}
              <Link to="/profile" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium">Profile</p>
                  <p className="text-xs text-gray-500">Settings & Account</p>
                </div>
              </Link>
              
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar with Admin Menu */}
        {sidebarOpen && (
          <div className="w-64 bg-white shadow-sm min-h-[calc(100vh-4rem)]">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">Admin Panel</h3>
              <p className="text-xs text-gray-500">System Management</p>
            </div>
            <nav className="p-4 space-y-2">
              {adminMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeSection === item.id
                        ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
              
              {/* PROFILE LINK IN SIDEBAR TOO */}
              <Link 
                to="/profile"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Profile & Settings</span>
              </Link>
            </nav>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 p-4 md:p-6 bg-white m-4 rounded-lg shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              {adminMenuItems.find(item => item.id === activeSection)?.label || 'Admin Dashboard'}
            </h1>
            <p className="text-gray-600 mt-2">
              {activeSection === 'overview' ? 'System overview and statistics' : 
               `Manage ${adminMenuItems.find(item => item.id === activeSection)?.label.toLowerCase()}`}
            </p>
          </div>
          {renderSection()}
        </div>
      </div>

      <style>{`
        @keyframes slide {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        
        .animate-slide {
          animation: slide 10s linear infinite;
          display: flex;
          width: max-content;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;