import React, { useState } from "react";
import { useAuth } from "../context/Authcontext";

import {
  LogOut,
  Home,
  Calendar,
  Bell,
  AlertTriangle,
  MessageSquare,
  FileText,
  CreditCard,
  Menu,
  X,
  User,
  Building,
} from "lucide-react";

// ✅ EXACT MATCH WITH FILE NAMES
import HostelLeave from "./dashboard/Hosteleave";
import CalendarView from "./dashboard/Calender";
import Events from "./dashboard/events";
import Emergency from "./dashboard/Emergency";
import Feedback from "./dashboard/Feedback";
import Complaints from "./dashboard/Complaints";


const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'hostel-leave', label: 'Hostel Leave', icon: FileText },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'events', label: 'Events', icon: Bell },
    { id: 'emergency', label: 'Emergency', icon: AlertTriangle },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'complaints', label: 'Complaints', icon: FileText },
    
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'hostel-leave':
        return <HostelLeave />;
      case 'calendar':
        return <CalendarView />;
      case 'events':
        return <Events />;
      case 'emergency':
        return <Emergency />;
      case 'feedback':
        return <Feedback />;
      case 'complaints':
        return <Complaints />;
      
      default:
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome, {user?.name}!</h2>
            <p className="text-gray-600">Select a section from the sidebar to get started.</p>
          </div>
        );
    }
  };

  return (
    <div className="h-auto flex flex-col p-5 bg-blue-50">
      {/* Top Navigation */}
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
  {/* Image Container - Bigger and slides one by one */}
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
        alt="Fourth Logo" 
        className="h-16 w-16 object-contain"
      />
    </div>
  </div>
  
  
</div>

<style jsx>{`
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
  <span className="ml-2 text-xl font-bold text-gray-800">Dr.Mahalingam College of Egineering and Technology</span>
</div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-64 bg-white shadow-sm min-h-[calc(100vh-4rem)]">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">User Panel</h3>
              <p className="text-xs text-gray-500">System Access</p>
            </div>
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeSection === item.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 p-4 md:p-6">
          {renderSection()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;