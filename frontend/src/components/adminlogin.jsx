// frontend/src/components/AdminLogin.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  GraduationCap,
  Shield,
  ChevronRight,
  Users,
  ArrowLeft,
  Bell,
  Calendar,
  CreditCard,
  Building,
  Key
} from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const navigate = useNavigate();

  // EXACT SAME SLIDESHOW AS LOGIN PAGE
  const slides = [
    {
      id: 1,
      imageUrl: "https://edu.ieee.org/in-mcet/wp-content/uploads/sites/970/2022/12/DJI_0102.00_00_00_00.Still001-1-1024x576.jpg",
      overlayText: "Comfortable Living Spaces"
    },
    {
      id: 2,
      imageUrl: "https://drmcet.ac.in/wp-content/uploads/2025/02/MCET-CAMPUS-1980x1114.jpg",
      overlayText: "Smart Room Allocation"
    },
    {
      id: 3,
      imageUrl: "https://storage.googleapis.com/educrib/colleges/uploads/Dr.%20Mahalingam%20College%20of%20Engineering%20&%20Technology,%20Pollachi%20Featured.jpg",
      overlayText: "Healthy & Delicious Food"
    },
    {
      id: 4,
      imageUrl: "https://edu.ieee.org/in-mcet/wp-content/uploads/sites/970/2022/12/DJI_0102.00_00_00_00.Still001-1-1024x576.jpg",
      overlayText: "Dedicated Study Areas"
    },
    {
      id: 5,
      imageUrl: "https://lh5.googleusercontent.com/p/AF1QipPDGLKMFUlxQnif8wEJjfGVsZAvxcrcHVwhE0cy=w408-h306-k-no",
      overlayText: "Safe & Secure Campus"
    }
  ];

  // Auto slide rotation - SAME AS LOGIN
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  // Load remembered admin email
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberAdminEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // ADMIN LOGIN VALIDATION
  const validateForm = () => {
    if (!email.trim()) {
      setError('Please enter admin email');
      return false;
    }
    
    // Check if it's an MCET admin email - CHANGED TO @mcet.in
    const isMcetAdminEmail = email.toLowerCase().endsWith('@mcet.in');
    
    if (!isMcetAdminEmail) {
      setError('Only @mcet.in emails are allowed for admin login');
      return false;
    }
    
    if (!password.trim()) {
      setError('Please enter admin password');
      return false;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    
    return true;
  };

  // ADMIN LOGIN HANDLER - FIXED VERSION
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Admin login attempt:', email);
      
      // DEMO ADMIN CREDENTIALS - UPDATED FOR @mcet.in
      const demoAdmins = [
        { email: 'admin@mcet.in', password: 'admin123', name: 'System Administrator', role: 'admin' },
        { email: 'staff@mcet.in', password: 'staff123', name: 'College Staff', role: 'staff' },
        { email: 'warden@mcet.in', password: 'warden123', name: 'Hostel Warden', role: 'warden' },
        { email: 'principal@mcet.in', password: 'principal123', name: 'College Principal', role: 'principal' }
      ];

      // Find admin
      const admin = demoAdmins.find(
        admin => admin.email === email.toLowerCase() && admin.password === password
      );

      if (admin) {
        // FIXED: Save admin session in the format App.jsx expects
        const token = 'admin-token-' + Date.now();
        const userData = {
          _id: 'admin-' + admin.email.split('@')[0],
          name: admin.name,
          email: admin.email,
          role: admin.role,
          department: 'Administration',
          phone: '+91 9876543210'
        };
        
        // Save to localStorage in correct format
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Also keep the old format for backward compatibility
        localStorage.setItem('adminData', JSON.stringify({
          ...userData,
          token: token,
          loginTime: new Date().toISOString()
        }));
        localStorage.setItem('isAdmin', 'true');
        
        if (rememberMe) {
          localStorage.setItem('rememberAdminEmail', email);
        } else {
          localStorage.removeItem('rememberAdminEmail');
        }
        
        console.log('Admin login successful:', userData);
        console.log('Token saved:', token);
        
        setSuccess(`Welcome ${admin.name}! Redirecting to admin dashboard...`);
        
        // Redirect to admin dashboard after 1 second
        setTimeout(() => {
          navigate('/admin_dashboard');
        }, 1000);
        
      } else {
        setError('Invalid admin credentials. Please try again.');
      }
      
    } catch (err) {
      console.error('Admin login error:', err);
      setError('Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex overflow-hidden">
      {/* LEFT SIDE - EXACT SAME AS LOGIN PAGE */}
      <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black">
          {/* Slideshow Container */}
          <div className="relative w-full h-full">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {/* Background with Image */}
                <div className="absolute inset-0">
                  {/* Background Image */}
                  {slide.imageUrl && (
                    <div 
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ 
                        backgroundImage: `url('${slide.imageUrl}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                      }}
                    />
                  )}
                  
                  {/* Reduced gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* University Info Overlay - SAME AS LOGIN */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-8">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-white mb-2">
              University Hostel Management System
            </h3>
            <p className="text-gray-300">
              Admin Portal - Secure Access Control
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - ADMIN LOGIN FORM */}
      <div className="flex-1 lg:w-5/12 flex flex-col h-screen">
        {/* University Header - SAME AS LOGIN */}
        <div className="bg-white px-6 py-4 border-b border-gray-100">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">
                  Dr.Mahalingam College
                </h1>
                <p className="text-xs text-gray-600">
                  Hostel Management Portal - Admin Access
                </p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to Student Login
            </button>
          </div>
        </div>

        {/* Scrolling Announcements - SAME COLORS AS LOGIN */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-4 py-2">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full whitespace-nowrap flex-shrink-0">
                ADMIN ANNOUNCEMENTS
              </span>
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-scroll whitespace-nowrap">
                  <span className="text-xs text-blue-800 font-medium">
                    • Staff meeting: Jan 18, 3 PM - Conference Room • 
                    • Security audit scheduled for Jan 22 • 
                    • Financial reports due by Jan 25 •
                  </span>
                  <span className="text-xs text-blue-800 font-medium ml-4">
                    • Staff meeting: Jan 18, 3 PM - Conference Room • 
                    • Security audit scheduled for Jan 22 • 
                    • Financial reports due by Jan 25 •
                  </span>
                </div>
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-blue-50 to-transparent"></div>
                <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-blue-50 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Login Form Container */}
        <div className="flex-1 p-4 overflow-hidden">
          <div className="h-full max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-full flex flex-col">
              {/* Form Header */}
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  Admin & Staff Login
                </h2>
                <p className="text-xs text-gray-600">
                  Secure access to management dashboard
                </p>
              </div>

              {/* Success/Error Messages */}
              <div className="mb-3">
                {success && (
                  <div className="p-2 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                    <div className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin mt-0.5 flex-shrink-0"></div>
                    <p className="text-xs text-green-700">{success}</p>
                  </div>
                )}
                {error && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-red-700">{error}</p>
                  </div>
                )}
              </div>

              {/* Admin Login Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Admin Email Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Admin Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      required
                      disabled={loading}
                      className="w-full pl-7 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="admin@university.edu"
                    />
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1 ml-1">
                    Use admin/staff email credentials
                  </p>
                </div>

                {/* Admin Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Admin Password *
                    </label>
                    <button 
                      type="button" 
                      onClick={() => navigate('/admin-forgot-password')}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      required
                      disabled={loading}
                      className="w-full pl-7 pr-8 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Enter admin password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="remember-me"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3 h-3 text-blue-600 rounded focus:ring-blue-500"
                    disabled={loading}
                  />
                  <label htmlFor="remember-me" className="ml-2 text-xs text-gray-700">
                    Remember me on this device
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium py-2.5 px-4 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg text-sm"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      Access Admin Dashboard
                    </>
                  )}
                </button>
              </form>

              {/* Divider - REMOVED "Other Access" Section */}
              <div className="mt-4 flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="mx-3 text-xs text-gray-500">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>

              {/* Student Registration Option */}
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => navigate('/')}
                  className="w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-gray-700 text-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Student Login
                </button>
                
                <button
                  onClick={() => navigate('/admin-registration')}
                  className="w-full py-2 px-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2 shadow-md text-sm"
                >
                  <Shield className="w-4 h-4" />
                  New Admin Registration
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Quick Links */}
              <div className="mt-4 grid grid-cols-4 gap-1">
                <button
                  onClick={() => navigate('/admin_dashboard')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/admin-reports')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Reports
                </button>
                <button
                  onClick={() => navigate('/admin-settings')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Settings
                </button>
                <button
                  onClick={() => navigate('/admin-help')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Help
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-2 text-center">
              <p className="text-[10px] text-gray-500">
                © 2024 University of Technology. All rights reserved.
                <br />
                <span className="text-gray-400">
                  Admin Portal v2.0 • Secure Access Only
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-scroll {
          animation: scroll 15s linear infinite;
          display: inline-block;
        }
        
        /* Ensure no body scroll */
        html, body {
          overflow: hidden;
          height: 100%;
        }
        
        .h-screen {
          height: 100vh;
          max-height: 100vh;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;