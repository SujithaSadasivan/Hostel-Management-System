// frontend/src/components/SignupForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';
import { 
  Mail, 
  Lock, 
  AlertCircle, 
  User, 
  Eye, 
  EyeOff, 
  GraduationCap,
  Shield,
  ChevronRight,
  Users,
  Phone,
  Hash,
  Building,
  Calendar,
  CheckCircle,
  XCircle,
  ArrowLeft
} from 'lucide-react';

const SignupForm = () => {
  const [formData, setFormData] = useState({
    studentId: '',
    fullName: '',
    email: '',
    phone: '',
    department: '',
    year: '',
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
  
  const { signup, user } = useAuth();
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

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    if (!formData.studentId.trim()) {
      setError('Please enter your Student ID');
      return false;
    }
    
    if (!formData.fullName.trim()) {
      setError('Please enter your full name');
      return false;
    }
    
    if (!formData.email.trim()) {
      setError('Please enter your email');
      return false;
    }
    
    if (!formData.email.endsWith('@university.edu')) {
      setError('Please use your university email (@university.edu)');
      return false;
    }
    
    if (!formData.phone.trim()) {
      setError('Please enter your phone number');
      return false;
    }
    
    if (!formData.department) {
      setError('Please select your department');
      return false;
    }
    
    if (!formData.year) {
      setError('Please select your year');
      return false;
    }
    
    if (!formData.password.trim()) {
      setError('Please enter a password');
      return false;
    }
    
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Registering student...');
      
      // Here you would call your signup API
      // const result = await signup(formData);
      
      // For demo purposes, simulate successful registration
      setTimeout(() => {
        setSuccess('Registration successful! Redirecting to login...');
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }, 1500);
      
    } catch (err) {
      console.error('Signup form error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const departments = [
    'Computer Science',
    'Information Technology',
    'Electronics & Communication',
    'Electrical & Electronics',
    'Mechanical Engineering',
    'Civil Engineering',
    'Biotechnology'
  ];

  const years = ['First Year', 'Second Year', 'Third Year', 'Fourth Year'];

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
              Serving 5000+ students across 15 hostels with modern facilities
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - COMPACT REGISTRATION FORM */}
      <div className="flex-1 lg:w-5/12 flex flex-col h-screen">
        {/* University Header - SAME AS LOGIN (Compact) */}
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
                  Hostel Management Portal
                </p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/login')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to Login
            </button>
          </div>
        </div>

        {/* Scrolling Announcements - COMPACT VERSION */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-4 py-2">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full whitespace-nowrap flex-shrink-0">
                ANNOUNCEMENTS
              </span>
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-scroll whitespace-nowrap">
                  <span className="text-xs text-blue-800 font-medium">
                    • Hostel admission for 2024 batch starts from Jan 15 • 
                    Last date for mess fee payment: Jan 20 • 
                    Maintenance work in Block A on Jan 18-19 •
                  </span>
                  <span className="text-xs text-blue-800 font-medium ml-4">
                    • Hostel admission for 2024 batch starts from Jan 15 • 
                    Last date for mess fee payment: Jan 20 • 
                    Maintenance work in Block A on Jan 18-19 •
                  </span>
                </div>
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-blue-50 to-transparent"></div>
                <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-blue-50 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Registration Form Container - COMPACT & NO SCROLL */}
        <div className="flex-1 p-4 overflow-hidden">
          <div className="h-full max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-full flex flex-col">
              {/* Form Header */}
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  New Student Registration
                </h2>
                <p className="text-xs text-gray-600">
                  Register for hostel accommodation
                </p>
              </div>

              {/* Success/Error Messages */}
              <div className="mb-3">
                {success && (
                  <div className="p-2 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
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

              {/* Registration Form - COMPACT */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-hidden">
                <div className="h-[calc(100%-60px)] overflow-y-auto pr-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Student ID */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Student ID *
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <input
                          type="text"
                          name="studentId"
                          value={formData.studentId}
                          onChange={handleChange}
                          required
                          disabled={loading}
                          className="w-full pl-7 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                          placeholder="MCET2024001"
                        />
                      </div>
                    </div>

                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                          disabled={loading}
                          className="w-full pl-7 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        University Email *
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
                          placeholder="rollno@university.edu"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          disabled={loading}
                          className="w-full pl-7 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                          placeholder="+91 9876543210"
                        />
                      </div>
                    </div>

                    {/* Department */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Department *
                      </label>
                      <div className="relative">
                        <Building className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          required
                          disabled={loading}
                          className="w-full pl-7 pr-7 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none"
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Year */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Year *
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                        <select
                          name="year"
                          value={formData.year}
                          onChange={handleChange}
                          required
                          disabled={loading}
                          className="w-full pl-7 pr-7 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none"
                        >
                          <option value="">Select Year</option>
                          {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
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
                          placeholder="Min 8 characters"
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
                  </div>

                  {/* Terms and Conditions - COMPACT */}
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
                      I agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms</a> and <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
                    </label>
                  </div>
                </div>

                {/* Submit Button - Fixed at bottom of form */}
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-medium py-2 px-4 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow text-xs"
                  >
                    {loading ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3" />
                        Complete Registration
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Divider */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center">
                  <div className="flex-grow border-t border-gray-300"></div>
                  <span className="mx-2 text-[10px] text-gray-500">ALREADY REGISTERED?</span>
                  <div className="flex-grow border-t border-gray-300"></div>
                </div>

                {/* Login Option */}
                <button
                  onClick={() => navigate('/login')}
                  className="w-full mt-2 py-1.5 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-1 text-gray-700 text-xs"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Back to Student Login
                </button>
              </div>

              {/* Demo Info & Quick Links */}
              

                {/* Quick Links */}
                <div className="grid grid-cols-4 gap-0.5">
                  {['Facilities', 'Fees', 'Rules', 'Contact'].map((item) => (
                    <button
                      key={item}
                      onClick={() => navigate(`/${item.toLowerCase().replace(' ', '-')}`)}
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
                <span className="text-gray-400 ml-1">Hostel Management System v2.0</span>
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
        
        /* Custom scrollbar for form */
        .overflow-y-auto::-webkit-scrollbar {
          width: 3px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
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

export default SignupForm;