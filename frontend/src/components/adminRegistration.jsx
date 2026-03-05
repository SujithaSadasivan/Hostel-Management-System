// frontend/src/components/AdminRegistration.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  AlertCircle, 
  Shield,
  ChevronRight,
  ArrowLeft,
  GraduationCap,
  Eye, 
  EyeOff,
  CheckCircle
} from 'lucide-react';

const AdminRegistration = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  // SIMPLE ADMIN REGISTRATION VALIDATION
  // SIMPLE ADMIN REGISTRATION VALIDATION
const validateForm = () => {
  if (!formData.email.trim()) {
    setError('Please enter admin email');
    return false;
  }
  
  // Check for admin email domain - CHANGED TO @mcet.in
  const isValidAdminEmail = formData.email.toLowerCase().endsWith('@mcet.in');
  
  if (!isValidAdminEmail) {
    setError('Only @mcet.in emails are allowed for admin registration');
    return false;
  }
  
  if (!formData.password.trim()) {
    setError('Please enter a password');
    return false;
  }
  
  if (formData.password.length < 6) {
    setError('Password must be at least 6 characters');
    return false;
  }
  
  if (formData.password !== formData.confirmPassword) {
    setError('Passwords do not match');
    return false;
  }
  
  if (!formData.acceptTerms) {
    setError('Please accept the terms and conditions');
    return false;
  }
  
  return true;
};
  // ADMIN REGISTRATION HANDLER
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Registering admin...');
      
      // ADMIN REGISTRATION API CALL
      const response = await fetch('http://localhost:5000/api/admin/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Admin registration successful! Redirecting to admin login...');
        
        // Clear form
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          acceptTerms: false
        });
        
        // Redirect to admin login after 2 seconds
        setTimeout(() => {
          navigate('/admin-login');
        }, 2000);
        
      } else {
        setError(data.message || 'Registration failed. Please try again.');
      }
      
    } catch (err) {
      console.error('Admin registration error:', err);
      setError('Connection error. Please try again.');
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
              Admin Portal - Staff Registration
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - SIMPLIFIED ADMIN REGISTRATION FORM */}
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
                  Hostel Management Portal - Admin Registration
                </p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/admin-login')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to Admin Login
            </button>
          </div>
        </div>

        {/* Scrolling Announcements - SAME COLORS */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-4 py-2">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full whitespace-nowrap flex-shrink-0">
                ADMIN REGISTRATION
              </span>
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-scroll whitespace-nowrap">
                  <span className="text-xs text-blue-800 font-medium">
                    • Use official admin/staff email addresses only • 
                    • Accounts will be activated after verification •
                  </span>
                  <span className="text-xs text-blue-800 font-medium ml-4">
                    • Use official admin/staff email addresses only • 
                    • Accounts will be activated after verification •
                  </span>
                </div>
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-blue-50 to-transparent"></div>
                <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-blue-50 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Registration Form Container */}
<div className="flex-1 p-4 overflow-hidden">
  <div className="h-full max-w-2xl mx-auto">
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-full flex flex-col">
      {/* Form Header - WITHOUT LOGO/SYMBOL */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          New Admin Registration
        </h2>
        <p className="text-sm text-gray-600">
          Create admin/staff account
        </p>
      </div>
              {/* Success/Error Messages */}
              <div className="mb-0">
                {success && (
                  <div className="p-2 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-green-700">{success}</p>
                  </div>
                )}
                {error && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-2 h-2 text-red-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-red-700">{error}</p>
                  </div>
                )}
              </div>

              {/* Admin Registration Form - SIMPLIFIED */}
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
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="w-full pl-7 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="admin@university.edu"
                    />
                  </div>
                  
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="w-full pl-7 pr-8 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Min 6 characters"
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

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="w-full pl-7 pr-8 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Re-enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={loading}
                    >
                      {showConfirmPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Terms and Conditions */}
                <div className="mt-3 flex items-start">
                  <input
                    type="checkbox"
                    id="accept-terms"
                    name="acceptTerms"
                    checked={formData.acceptTerms}
                    onChange={handleChange}
                    className="w-3 h-3 text-blue-600 rounded focus:ring-blue-500 mt-0.5 flex-shrink-0"
                    disabled={loading}
                  />
                  <label htmlFor="accept-terms" className="ml-2 text-[10px] text-gray-700">
                    I agree to the <a href="/admin-terms" className="text-blue-600 hover:underline">Admin Terms</a> and <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium py-2 px-4 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow text-xs mt-2"
                >
                  {loading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating Admin Account...
                    </>
                  ) : (
                    <>
                      <Shield className="w-3 h-3" />
                      Register Admin Account
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="mt-2 pt-1 border-t border-gray-100">
                <div className="flex items-center">
                  <div className="flex-grow border-t border-gray-300"></div>
                  <span className="mx-2 text-[10px] text-gray-500">ALREADY HAVE ADMIN ACCOUNT?</span>
                  <div className="flex-grow border-t border-gray-300"></div>
                </div>

                {/* Login Option */}
                <button
                  onClick={() => navigate('/admin-login')}
                  className="w-full mt-1 py-1.5 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-1 text-gray-700 text-xs"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Go to Admin Login
                </button>
              </div>

              {/* Quick Links */}
              <div className="grid grid-cols-4 gap-0.5 mt-3">
                {['Dashboard', 'Reports', 'Settings', 'Help'].map((item) => (
                  <button
                    key={item}
                    onClick={() => navigate(`/admin-${item.toLowerCase()}`)}
                    className="text-[9px] text-gray-600 hover:text-blue-600 text-center p-0.5 hover:bg-blue-50 rounded transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-1 text-center">
              <p className="text-[8px] text-gray-500">
                © 2024 University of Technology. All rights reserved.
                <span className="text-gray-400 ml-1">Admin Portal v2.0</span>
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

export default AdminRegistration;