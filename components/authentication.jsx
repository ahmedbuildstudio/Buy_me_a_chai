'use client';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify-icon/react';
import { useSession, signIn } from 'next-auth/react';

const Authentication = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [toast, setToast] = useState(null);
  const [loadingProvider, setLoadingProvider] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/dashboard');
    }
  }, [status, router]);

  const showToast = (msg, duration = 3500) => {
    setToast(msg);
    setTimeout(() => setToast(null), duration);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (mode === 'signup') {
      if (!formData.name) {
        newErrors.name = 'Full name is required';
      } else if (formData.name.length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showToast('Please fix the errors above', 2000);
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        email: formData.email.toLowerCase(),
        password: formData.password,
        isSignup: mode === 'signup',
        name: formData.name,
        redirect: false,
      });

      if (result?.error) {
        const errorMsg = result.error.includes('already registered')
          ? 'This email is already registered. Please login instead.'
          : result.error.includes('No account found')
            ? 'No account found. Please sign up instead.'
            : result.error.includes('Invalid email or password')
              ? 'Invalid email or password'
              : result.error.includes('social login')
                ? 'This account uses social login. Please sign in with your provider.'
                : result.error || 'Authentication failed';
        
        showToast(errorMsg, 4000);
      } else if (result?.ok) {
        showToast(
          mode === 'signup'
            ? '✓ Account created successfully! Redirecting...'
            : '✓ Welcome back! Redirecting...'
        );
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      }
    } catch (error) {
      showToast(error?.message || 'An unexpected error occurred', 4000);
    } finally {
      setIsLoading(false);
    }
  };

  // 👇 UPDATED OAuth HANDLER
  const handleOAuth = async (provider) => {
    setLoadingProvider(provider);
    try {
      await signIn(provider, {
        callbackUrl: '/dashboard',
        redirect: true, // Let NextAuth handle redirect
      });
    } catch (error) {
      console.error(`OAuth error with ${provider}:`, error);
      setLoadingProvider(null);
      showToast(`Failed to login with ${provider}. Please try again.`);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          border: '3px solid #f0e0d1',
          borderTopColor: '#855300',
          animation: 'spin 0.8s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <>
      {/* Your existing styles and JSX - keep everything the same */}
      <style>{`
        .glass-card {
          background: rgba(255, 248, 244, 0.65);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(134, 116, 97, 0.12);
        }
        .bouncy-hover {
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .bouncy-hover:hover {
          transform: scale(1.03);
        }
        .tab-active {
          background: #855300;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(133,83,0,0.25);
        }
        .tab-inactive {
          color: #534434;
        }
        .tab-inactive:hover {
          background: rgba(133,83,0,0.08);
        }
        .toast-bar {
          position: fixed;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%) translateY(80px);
          background: #2D2520;
          color: white;
          padding: 12px 20px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 500;
          font-family: 'Poppins', sans-serif;
          box-shadow: 0 8px 32px rgba(45,37,32,0.25);
          transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s;
          opacity: 0;
          z-index: 9999;
          max-width: calc(100vw - 32px);
          width: max-content;
          text-align: center;
          white-space: normal;
          word-break: break-word;
        }
        .toast-bar.visible {
          transform: translateX(-50%) translateY(0);
          opacity: 1;
        }
        .btn-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
          flex-shrink: 0;
        }
        .error-message {
          color: #d32f2f;
          font-size: 12px;
          margin-top: 4px;
          margin-left: 4px;
          display: block;
        }
        .input-error {
          border-color: #d32f2f !important;
        }
      `}</style>

      {/* Toast notification */}
      <div className={`toast-bar ${toast ? 'visible' : ''}`}>
        {toast}
      </div>

      <div className="bg-background text-on-background font-body-md min-h-screen overflow-x-hidden">
        <main className="flex min-h-screen flex-col md:flex-row">

          {/* Left decorative panel */}
          <section className="hidden md:flex md:w-1/2 relative flex-col items-center justify-center p-10 bg-surface-container-low overflow-hidden">
            <div className="relative z-10 -top-12 flex flex-col items-center text-center">
              <div className="relative w-72 h-72 mb-12">
                <div className="absolute -top-12 right-12 -translate-x-1/2 flex space-x-4">
                  <div className="w-2 h-12 bg-outline-variant rounded-full steam-animation" style={{ animationDelay: '0s' }} />
                  <div className="w-2 h-16 bg-outline-variant rounded-full steam-animation" style={{ animationDelay: '0.4s' }} />
                  <div className="w-2 h-10 bg-outline-variant rounded-full steam-animation" style={{ animationDelay: '0.2s' }} />
                </div>
                <div className="w-full h-full bg-surface-container-highest rounded-full shadow-2xl flex items-center justify-center border-8 border-surface-container">
                  <img
                    className="w-full h-full rounded-full object-contain"
                    alt="Chai cup illustration"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhecBmajj8IruOJd5MWhhS89D1NZzQjK_h9Z6GiicvVQnyUmaydm2cwU3DID9AympShX__NXvjFMqUQXRXt6mMB5v8EECJPP44gSsoRHC9mPBa3ZyOtAqKS4MSBQ7HmtvhauV3WD5jlv7EpxWL6AJ1I5foWxX4XZ8nFpmBO3teiyGmYiYrWtOuG6wILk6K9HnYl5yAMtAaLqeMcyVQEkmrr59whGlQ66hxuQ0NXXS7Z4ndqdD2K6c9nq3D9DdrScFNGcST09ZMvmB_"
                  />
                </div>
              </div>
              <h1 className="font-display text-display text-primary mb-4">
                {mode === 'login' ? <>Welcome back,<br />Creator.</> : <>Start your<br />journey. </>}
              </h1>
              <p className="text-on-surface-variant text-body-lg max-w-md">
                {mode === 'login'
                  ? 'Fuel your creativity one cup at a time. Join the community of passionate makers and their supporters.'
                  : 'Set up your free creator page in minutes and start receiving chai from your fans.'}
              </p>
            </div>
            <div className="absolute bottom-10 left-10 flex items-center space-x-2">
              <span className="material-symbols-outlined text-primary text-headline-md" style={{ fontVariationSettings: "'FILL' 1" }}>local_cafe</span>
              <span className="font-display text-headline-md text-primary tracking-tight">Buy Me A Chai</span>
            </div>
          </section>

          {/* Right: Auth card */}
          <section className="flex-1 flex items-center justify-center p-4 md:p-10 relative">
            <div className="w-full max-w-[480px] glass-card rounded-[2rem] p-6 sm:p-8 shadow-2xl relative">

              {/* Tab switcher */}
              <div className="flex bg-surface-container p-1 rounded-full mb-6 w-fit mx-auto border border-outline/10">
                <button
                  className={`px-8 py-2.5 rounded-full text-label-md transition-all duration-300 ${mode === 'login' ? 'tab-active' : 'tab-inactive'}`}
                  onClick={() => {
                    setMode('login');
                    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                    setErrors({});
                  }}
                >
                  Login
                </button>
                <button
                  className={`px-8 py-2.5 rounded-full text-label-md transition-all duration-300 ${mode === 'signup' ? 'tab-active' : 'tab-inactive'}`}
                  onClick={() => {
                    setMode('signup');
                    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                    setErrors({});
                  }}
                >
                  Sign Up
                </button>
              </div>

              <p className="text-on-surface-variant text-body-md text-center mb-6">
                {mode === 'login' ? 'Access your personalized creator studio' : 'Start accepting support in minutes'}
              </p>

              {/* OAuth buttons grid */}
              <div className="grid grid-cols-1 gap-3 mb-4">
                <div onClick={() => handleOAuth('google')}
                 className="flex flex-row items-center justify-center py-3 px-4 hover:bg-[#aa3a3464] rounded-lg border border-outline/20 cursor-pointer">
                  <iconify-icon icon="logos:google-icon" className="text-2xl mr-2" />
                  <p>Continue with Google</p>
                </div>

                <div onClick={() => handleOAuth('github')}
                 className="flex flex-row items-center justify-center py-3 px-4 hover:bg-[#2c222264] rounded-lg border border-outline/20 cursor-pointer">
                  <iconify-icon icon="logos:github-icon" className="text-2xl mr-2" />
                  <p>Continue with GitHub</p>
                </div>

                <div onClick={() => handleOAuth('discord')}
                 className="flex flex-row items-center justify-center py-3 px-4 hover:bg-[#715ec264] rounded-lg border border-outline/20 cursor-pointer">
                  <iconify-icon icon="logos:discord-icon" className="text-xl mr-2 ml-2" />
                  <p>Continue with Discord</p>
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="h-px flex-1 bg-outline-variant/40" />
                <span className="text-label-md text-on-surface-variant/60 uppercase tracking-widest text-xs">
                  Or continue with email
                </span>
                <div className="h-px flex-1 bg-outline-variant/40" />
              </div>

              {/* Email / password form */}
              <form className="space-y-4" onSubmit={handleEmailAuth}>
                {mode === 'signup' && (
                  <div>
                    <label className="block text-label-md text-on-surface-variant mb-2 ml-1">Full Name</label>
                    <input
                      className={`w-full h-14 px-5 bg-surface-container-low border border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 rounded-xl transition-all outline-none ${errors.name ? 'input-error' : ''}`}
                      placeholder="Sarah Creates"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                    {errors.name && <span className="error-message">{errors.name}</span>}
                  </div>
                )}
                <div>
                  <label className="block text-label-md text-on-surface-variant mb-2 ml-1">Email Address</label>
                  <input
                    className={`w-full h-14 px-5 bg-surface-container-low border border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 rounded-xl transition-all outline-none ${errors.email ? 'input-error' : ''}`}
                    placeholder="name@example.com"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="text-label-md text-on-surface-variant">Password</label>
                    {mode === 'login' && (
                      <Link className="text-xs text-primary hover:underline transition-all" href="/coming-soon?page=help">
                        Forgot?
                      </Link>
                    )}
                  </div>
                  <input
                    className={`w-full h-14 px-5 bg-surface-container-low border border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 rounded-xl transition-all outline-none ${errors.password ? 'input-error' : ''}`}
                    placeholder="••••••••"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="block text-label-md text-on-surface-variant mb-2 ml-1">Confirm Password</label>
                    <input
                      className={`w-full h-14 px-5 bg-surface-container-low border border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 rounded-xl transition-all outline-none ${errors.confirmPassword ? 'input-error' : ''}`}
                      placeholder="••••••••"
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                    {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-14 bg-gradient-to-r from-primary-container to-primary text-on-primary-container font-bold text-body-md rounded-xl shadow-lg hover:shadow-primary-container/20 bouncy-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading && <span className="btn-spinner" />}
                    {mode === 'login' ? 'Continue to Studio' : 'Create My Account'}
                  </button>
                </div>
              </form>

              <p className="text-center text-xs text-on-surface-variant/60 mt-6 leading-relaxed">
                By continuing, you agree to Buy Me A Chai&apos;s{' '}
                <Link className="text-primary hover:underline" href="/coming-soon?page=terms">Terms of Service</Link>
                {' '}and{' '}
                <Link className="text-primary hover:underline" href="/coming-soon?page=privacy">Privacy Policy</Link>.
              </p>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default Authentication;