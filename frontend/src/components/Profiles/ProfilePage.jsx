// frontend/src/components/Profile/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { User, Settings, Bell, Shield, Globe, Save, CheckCircle, AlertCircle, Mail, Phone, Building, Key } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const navigate = useNavigate();
  
  // Profile state
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    role: ''
  });
  
  // Admin settings state
  const [adminSettings, setAdminSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    autoApproveLeaves: false,
    maintenanceMode: false,
    twoFactorAuth: true,
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isAdmin, setIsAdmin] = useState(false);

  // Load user data from localStorage
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    // Set profile data
    setProfile({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '+91 9876543210',
      department: user.department || 'Administration',
      role: user.role || 'user'
    });
    
    // Check if user is admin
    setIsAdmin(user.role === 'admin');
    
    // Load admin settings from localStorage if admin
    if (user.role === 'admin') {
      const savedSettings = localStorage.getItem('adminSettings');
      if (savedSettings) {
        setAdminSettings(JSON.parse(savedSettings));
      }
    }
  }, [navigate]);

  const handleProfileUpdate = async () => {
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      // Prepare updated data
      const updatedData = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        department: profile.department
      };
      
      // Update in backend (adjust API endpoint as needed)
      const response = await axios.put(
        `http://localhost:5000/api/users/${user._id}`,
        updatedData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Update localStorage
      const updatedUser = { ...user, ...response.data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Also save to adminProfile for admin users
      if (isAdmin) {
        localStorage.setItem('adminProfile', JSON.stringify(profile));
      }
      
      showMessage('success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      showMessage('error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key) => {
    const newSettings = {
      ...adminSettings,
      [key]: !adminSettings[key]
    };
    
    setAdminSettings(newSettings);
    localStorage.setItem('adminSettings', JSON.stringify(newSettings));
    showMessage('success', 'Setting updated successfully');
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleSystemReset = () => {
    if (!window.confirm('Are you sure you want to reset all system settings to default?')) {
      return;
    }
    
    const defaultSettings = {
      emailNotifications: true,
      pushNotifications: false,
      autoApproveLeaves: false,
      maintenanceMode: false,
      twoFactorAuth: true,
    };
    
    setAdminSettings(defaultSettings);
    localStorage.setItem('adminSettings', JSON.stringify(defaultSettings));
    showMessage('success', 'System settings reset to default');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Profile & Settings</h1>
          <p className="text-gray-600 mt-1">
            {isAdmin ? 'Manage your personal information and system preferences' : 'Manage your personal information'}
          </p>
        </div>

        {/* Message Display */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center gap-2">
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600" />
              )}
              <span className={message.type === 'success' ? 'text-green-700' : 'text-red-700'}>
                {message.text}
              </span>
            </div>
          </div>
        )}

        {/* Tab Navigation - Only show admin tab if user is admin */}
        {isAdmin ? (
          <div className="flex space-x-1 border-b border-gray-200 mb-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-3 font-medium text-sm md:text-base relative ${
                activeTab === 'profile'
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 md:w-5 md:h-5" />
                Personal Profile
              </div>
              {activeTab === 'profile' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-3 font-medium text-sm md:text-base relative ${
                activeTab === 'settings'
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 md:w-5 md:h-5" />
                Admin Settings
              </div>
              {activeTab === 'settings' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
              )}
            </button>
          </div>
        ) : (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </h2>
          </div>
        )}

        {/* Content Area */}
        {activeTab === 'profile' || !isAdmin ? (
          /* PROFILE CONTENT (for all users) */
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              {/* Profile Header */}
              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 mb-8">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-10 h-10 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{profile.name}</h2>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      <Mail className="w-3 h-3" />
                      {profile.email}
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      <Building className="w-3 h-3" />
                      {profile.department}
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                      <Key className="w-3 h-3" />
                      {profile.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Profile Form */}
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        Full Name
                      </span>
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({...profile, name: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        Email Address
                      </span>
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({...profile, email: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </span>
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({...profile, phone: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center gap-1">
                        <Building className="w-4 h-4" />
                        Department
                      </span>
                    </label>
                    <select
                      value={profile.department}
                      onChange={(e) => setProfile({...profile, department: e.target.value})}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Administration">Administration</option>
                      <option value="Academic">Academic</option>
                      <option value="Hostel">Hostel</option>
                      <option value="Finance">Finance</option>
                      <option value="Security">Security</option>
                      <option value="Student">Student</option>
                      <option value="Faculty">Faculty</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={handleProfileUpdate}
                    disabled={loading}
                    className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  
                  <button 
                    onClick={handleLogout}
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ADMIN SETTINGS CONTENT (only for admin users) */
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* System Settings Card */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Shield className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">System Settings</h2>
                    <p className="text-sm text-gray-500">Manage system preferences</p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    { key: 'emailNotifications', icon: Bell, title: 'Email Notifications', desc: 'Receive email alerts' },
                    { key: 'pushNotifications', icon: Bell, title: 'Push Notifications', desc: 'Browser notifications' },
                    { key: 'twoFactorAuth', icon: Shield, title: 'Two-Factor Authentication', desc: 'Extra security layer' },
                    { key: 'autoApproveLeaves', icon: Globe, title: 'Auto-Approve Leaves', desc: 'Auto approve short leaves' },
                    { key: 'maintenanceMode', icon: Settings, title: 'Maintenance Mode', desc: 'Put system in maintenance' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <item.icon className="w-5 h-5 text-gray-500" />
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSettingChange(item.key)}
                        className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                          adminSettings[item.key] ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${
                          adminSettings[item.key] ? 'translate-x-6' : ''
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger Zone Card */}
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Shield className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-red-800">Danger Zone</h2>
                    <p className="text-sm text-red-600">Critical system operations</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-red-700">Clear All Data</p>
                      <p className="text-sm text-red-600">Permanently delete all records</p>
                    </div>
                    <button 
                      onClick={() => {
                        if (window.confirm('This will delete all saved settings and profile. Are you sure?')) {
                          localStorage.removeItem('adminSettings');
                          localStorage.removeItem('adminProfile');
                          showMessage('success', 'All local data cleared');
                        }
                      }}
                      className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Clear Data
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-red-700">Reset System</p>
                      <p className="text-sm text-red-600">Reset all settings to default</p>
                    </div>
                    <button 
                      onClick={handleSystemReset}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Reset System
                    </button>
                  </div>
                  
                  <div className="pt-4 border-t border-red-200">
                    <button 
                      onClick={handleLogout}
                      className="w-full px-4 py-2.5 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;