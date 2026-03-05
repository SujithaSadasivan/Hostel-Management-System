import React from 'react';
import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProfileDropdown = () => {
  return (
    <div className="relative group">
      {/* Profile Button */}
      <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center">
          <User className="w-4 h-4" />
        </div>
        <span className="hidden md:inline text-sm font-medium">Admin</span>
        <ChevronDown className="w-4 h-4 hidden md:inline" />
      </button>

      {/* Dropdown Menu */}
      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 
                      opacity-0 invisible group-hover:opacity-100 group-hover:visible 
                      transition-all duration-200 z-50">
        <div className="py-1">
          <Link 
            to="/profile" 
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-50"
          >
            <User className="w-4 h-4" />
            Profile & Settings
          </Link>
          
          <div className="border-t border-gray-100 my-1"></div>
          
          <button className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-600 hover:bg-gray-50">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileDropdown;