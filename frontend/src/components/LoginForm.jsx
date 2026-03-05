// frontend/src/components/LoginForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';
import { 
  Mail, 
  Lock, 
  AlertCircle, 
  LogIn, 
  Eye, 
  EyeOff, 
  GraduationCap,
  Building,
  Users,
  Shield,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Slideshow images - SIMPLIFIED like Signup form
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

  // Auto slide rotation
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

  // Load remembered email
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      console.log('Logging in...');
      
      const result = await login(email, password);
      console.log('Login result:', result);
      
      if (result.success) {
        // Save remember me preference
        if (rememberMe) {
          localStorage.setItem('rememberEmail', email);
        } else {
          localStorage.removeItem('rememberEmail');
        }
        
        // Navigate to dashboard
        navigate('/dashboard');
      } else {
        setError(result.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Login form error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex overflow-hidden">
      {/* Left Side - CLEARER SLIDESHOW like Signup */}
      <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black">
          {/* Slideshow Container - SIMPLIFIED */}
          <div className="relative w-full h-full">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {/* Background with Image - CLEARER like Signup */}
                <div className="absolute inset-0">
                  {/* Background Image with better quality */}
                  {slide.imageUrl && (
                    <div 
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ 
                        backgroundImage: `url('${slide.imageUrl}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        // Add these for better image quality
                        imageRendering: 'auto',
                        backfaceVisibility: 'hidden'
                      }}
                    />
                  )}
                  
                  {/* REDUCED gradient overlay for clearer images */}
                  <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* University Info Overlay */}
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

      {/* Right Side - Login Form */}
      <div className="flex-1 lg:w-5/12 flex flex-col h-screen">
        {/* University Header */}
        <div className="bg-white p-6">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Dr.Mahalingam College of Engineering and Technology
                </h1>
                <p className="text-gray-600 text-sm">
                  Hostel Management Portal
                </p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => navigate('/about')}
                className="text-gray-600 hover:text-blue-600 font-medium text-sm"
              >
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="text-gray-600 hover:text-blue-600 font-medium text-sm"
              >
                
              </button>
            </div>
          </div>
        </div>

        {/* Scrolling Announcements */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-3">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full whitespace-nowrap flex-shrink-0">
                ANNOUNCEMENTS
              </span>
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-scroll whitespace-nowrap">
                  <span className="text-sm text-blue-800 font-medium">
                    • Hostel admission for 2024 batch starts from Jan 15 • 
                    Last date for mess fee payment: Jan 20 • 
                    Maintenance work in Block A on Jan 18-19 • 
                    Library timings extended to 10 PM during exams •
                  </span>
                  {/* Duplicate content for seamless looping */}
                  <span className="text-sm text-blue-800 font-medium ml-8">
                    • Hostel admission for 2024 batch starts from Jan 15 • 
                    Last date for mess fee payment: Jan 20 • 
                    Maintenance work in Block A on Jan 18-19 • 
                    Library timings extended to 10 PM during exams •
                  </span>
                </div>
                {/* Gradient fade effect on edges */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-blue-50 to-transparent"></div>
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-blue-50 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Login Form Container */}
        <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              {/* Form Header */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-1">
                  
                </h2>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-700">{error}</p>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Input */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    University Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      required
                      disabled={loading}
                      className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="rollno@university.edu"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Password
                    </label>
                    <button 
                      type="button" 
                      onClick={() => navigate('/forgot-password')}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      required
                      disabled={loading}
                      className="w-full pl-9 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={loading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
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
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      Sign In to Dashboard
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="mt-4 flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="mx-3 text-xs text-gray-500">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>

              {/* Other Login Options */}
              <div className="mt-4 space-y-2">
                <button
  onClick={() => navigate('/admin-login')}  // This goes to the new admin login page
 className="w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-gray-700 text-sm"
>
  <Shield className="w-4 h-4 text-blue-300 group-hover:text-blue-200 transition-colors" />
  <span className="font-medium">Admin / Staff Login</span>
</button>
                
                <button
                  onClick={() => navigate('/signup')}
                  className="w-full py-2 px-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2 shadow-md text-sm"
                >
                  <Users className="w-4 h-4" />
                  New Student Registration
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Quick Links */}
              <div className="mt-4 grid grid-cols-4 gap-1">
                <button
                  onClick={() => navigate('/hostel-facilities')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Facilities
                </button>
                <button
                  onClick={() => navigate('/fee-structure')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Fees
                </button>
                <button
                  onClick={() => navigate('/rules')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Rules
                </button>
                <button
                  onClick={() => navigate('/contact-warden')}
                  className="text-[10px] text-gray-600 hover:text-blue-600 text-center p-1 hover:bg-blue-50 rounded transition-colors"
                >
                  Contact
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-2 text-center">
              <p className="text-[10px] text-gray-500">
                © 2024 University of Technology. All rights reserved.
                <br />
                <span className="text-gray-400">
                  Hostel Management System v2.0
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS for animations */}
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
          animation: scroll 20s linear infinite;
          display: inline-block;
          animation-delay: -5s;
        }
        
        /* Ensure all containers fit in viewport */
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

export default LoginForm;