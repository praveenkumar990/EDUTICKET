import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import emailjs from '@emailjs/browser';

const RegisterPage = () => {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OTP State
  const [step, setStep] = useState('form'); // 'form' or 'otp'
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(null);
  const [userOtp, setUserOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  React.useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpExpiry(Date.now() + 5 * 60 * 1000); // 5 minutes expiry

    setIsLoading(true);
    setServerError('');
    try {
      await emailjs.send(
        'service_wu8boia',
        'template_2u7nplt',
        {
          to_email: form.email,
          to_name: form.name.trim(),
          passcode: otp,
          'expire time': '5 minutes'
        },
        'foAeiyBGTnBABXXBk'
      );
      setStep('otp');
    } catch (err) {
      console.error('EmailJS Error:', err);
      setServerError('Failed to send OTP to your email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setOtpError('');
    setServerError('');

    if (!userOtp) {
      setOtpError('Please enter the OTP sent to your email.');
      return;
    }

    if (Date.now() > otpExpiry) {
      setOtpError('OTP has expired. Please refresh to try registering again.');
      return;
    }

    if (userOtp !== generatedOtp) {
      setOtpError('Invalid OTP entered. Please check again.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left: Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-700 via-indigo-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-32 right-10 w-80 h-80 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-indigo-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-white/15 rounded-lg p-2.5">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">EduTicket</h1>
              <p className="text-indigo-200 text-sm">Internal Event Booking Portal</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Join the<br />
            <span className="text-purple-200">Community.</span>
          </h2>
          <p className="text-indigo-200 text-lg max-w-md">
            Create your account to start booking tickets for campus events, seminars, and cultural programs.
          </p>
        </div>
      </div>

      {/* Right: Register/OTP Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="bg-indigo-600 rounded-lg p-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">EduTicket</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {step === 'form' ? 'Create an account' : 'Verify your email'}
          </h2>
          <p className="text-gray-500 mb-6">
            {step === 'form'
              ? 'Fill in your details to get started'
              : `We've sent a 6-digit OTP to ${form.email}`}
          </p>

          {serverError && (
            <div className="mb-4 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{serverError}</span>
            </div>
          )}

          {step === 'form' ? (
            <form onSubmit={handleSubmit} className="space-y-4" id="register-form">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input type="text" id="reg-name" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" className={`input-field ${errors.name ? 'input-error' : ''}`} />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input type="email" id="reg-email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={`input-field ${errors.email ? 'input-error' : ''}`} />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" id="reg-password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" className={`input-field ${errors.password ? 'input-error' : ''}`} />
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>
              <div>
                <label htmlFor="reg-department" className="block text-sm font-medium text-gray-700 mb-1">Department <span className="text-gray-400">(optional)</span></label>
                <input type="text" id="reg-department" name="department" value={form.department} onChange={handleChange} placeholder="e.g., Computer Science" className="input-field" />
              </div>
              <button type="submit" disabled={isLoading} className="btn-primary w-full py-2.5" id="register-btn">
                {isLoading ? <><Spinner size={18} color="white" /><span>Sending OTP...</span></> : 'Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4" id="otp-form">
              <div>
                <label htmlFor="otp-input" className="block text-sm font-medium text-gray-700 mb-1">Enter Verification Code</label>
                <input
                  type="text"
                  id="otp-input"
                  value={userOtp}
                  onChange={(e) => {
                    setUserOtp(e.target.value);
                    setOtpError('');
                  }}
                  placeholder="123456"
                  maxLength={6}
                  className={`input-field text-center text-xl tracking-widest ${otpError ? 'input-error' : ''}`}
                  autoFocus
                />
                {otpError && <p className="mt-1 text-xs text-red-500">{otpError}</p>}
              </div>
              <button type="submit" disabled={isLoading} className="btn-primary w-full py-2.5" id="verify-otp-btn">
                {isLoading ? <><Spinner size={18} color="white" /><span>Verifying & Creating Account...</span></> : 'Verify and Register'}
              </button>

              <button
                type="button"
                onClick={() => setStep('form')}
                disabled={isLoading}
                className="w-full text-sm text-indigo-600 hover:text-indigo-700 font-medium py-2"
              >
                Go back to edit details
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/" className="text-indigo-600 hover:text-indigo-700 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

