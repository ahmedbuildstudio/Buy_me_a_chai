'use client';
import Link from 'next/link';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signIn } from 'next-auth/react';

/** Generate a random placeholder API key for display */
function generateKey(prefix = 'bmc_live_') {
  const chars = 'abcdef0123456789';
  let result = prefix;
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/** Convert file to base64 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

const PageSetting = () => {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState(session?.user?.email || '');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');

  // API keys - Made editable
  const [clientId, setClientId] = useState(() => generateKey('bmc_live_'));
  const [clientSecret, setClientSecret] = useState(() => `sk_live_${generateKey('')}`);
  const [copySuccess, setCopySuccess] = useState({ id: false, secret: false });

  // File input refs
  const profileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  // Check authentication
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/authentication');
    }
  }, [status, router]);

  // Load user data from session
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const user = session.user;
      setEmail(user.email || '');
      setDisplayName(user.displayName || user.name || '');
      setUsername(user.username || user.pageSlug || '');
      setBio(user.bio || '');
      setCoverImage(user.coverImage || '');
      setProfileImage(user.profileImage || user.image || '');
      setBannerUrl(user.bannerUrl || user.coverImage || '');
      
      // Set the step based on onboarding step
      const userStep = user.onboardingStep || 1;
      if (userStep > step) {
        setStep(userStep);
      }
    }
  }, [status, session]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-chai-100 flex items-center justify-center">
        <div className="text-chai-700 text-lg font-medium">Loading...</div>
      </div>
    );
  }

  // --- Step 1: Save identity ---
  const handleStep1 = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username.trim()) { setError('Username is required'); setLoading(false); return; }
    if (!displayName.trim()) { setError('Display name is required'); setLoading(false); return; }
    if (!email.trim()) { setError('Email is required'); setLoading(false); return; }

    try {
      const slug = username.trim().toLowerCase();
      const payload = {
        username: slug,
        displayName: displayName.trim(),
        email: email.trim(),
        pageSlug: slug,
        onboardingStep: 2,
        ...(password.trim() ? { password: password.trim() } : {}),
      };

      const res = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save step 1');
      
      await update();
      await new Promise(resolve => setTimeout(resolve, 500));
      setStep(2);

    } catch (err) {
      setError(err.message);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  // --- Step 2: Save visuals & bio ---
  const handleStep2 = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio: bio.trim(),
          coverImage: coverImage || null,
          profileImage: profileImage || session?.user?.image || null,
          bannerUrl: bannerUrl || null,
          onboardingStep: 3,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save step 2');
      
      await update();
      await new Promise(resolve => setTimeout(resolve, 500));
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Step 3: Complete onboarding ---
  const handleStep3 = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboardingCompleted: true,
          onboardingStep: 3,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to complete onboarding');
      
      await update();
      await new Promise(resolve => setTimeout(resolve, 500));
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // --- Handle file upload ---
  const handleFileUpload = async (file, setImage) => {
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image (JPEG, PNG, WEBP, or GIF)');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setImage(base64);
      setError('');
    } catch (err) {
      setError('Failed to upload image');
    }
  };

  // --- Handle copy to clipboard ---
  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(prev => ({ ...prev, [type]: true }));
      setTimeout(() => {
        setCopySuccess(prev => ({ ...prev, [type]: false }));
      }, 2000);
    } catch (err) {
      setError('Failed to copy to clipboard');
    }
  };

  // --- Go back to dashboard ---
  const goToDashboard = () => {
    router.push('/dashboard');
  };

  const displayedSlug = username || session?.user?.pageSlug || session?.user?.username || '';
  const pageUrl = displayedSlug ? `bymeachai.com/${displayedSlug.toLowerCase()}` : 'bymeachai.com/yourname';

  return (
    <>
      <style>{`
        body { font-family: 'Poppins', sans-serif; background-color: #FDFBF7; }
        .grain-overlay {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          opacity: 0.03; pointer-events: none;
        }
        .step-active { background-color: #D4A574; color: white; border-color: #D4A574; }
        .step-inactive { background-color: #F5F1E8; color: #8A5D38; border-color: #EBE3D5; }
        .step-done { background-color: #2D2520; color: white; border-color: #2D2520; }
        input:focus, textarea:focus { outline: none; box-shadow: 0 0 0 3px rgba(212,165,116,0.2); border-color: #D4A574; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade { animation: fadeIn 0.4s ease-out forwards; }
        .copy-btn:hover { background-color: #D4A574; color: white; }
        .copy-btn:active { transform: scale(0.95); }
        .file-input-wrapper:hover { border-color: #D4A574; background-color: #FDFBF7; }
        .file-input-wrapper { transition: all 0.2s ease; }
        .shadow-soft { box-shadow: 0 4px 20px rgba(45, 37, 32, 0.06); }
        .shadow-soft-lg { box-shadow: 0 8px 40px rgba(45, 37, 32, 0.08); }
        .shadow-warm { box-shadow: 0 4px 20px rgba(212, 165, 116, 0.15); }
      `}</style>

      <div className="min-h-screen bg-chai-100 text-chai-800 relative flex items-center justify-center p-4 lg:p-8">
        <div className="grain-overlay fixed inset-0 z-50"></div>

        <div className="fixed top-0 left-0 w-150 h-150 rounded-full bg-chai-300/15 blur-3xl -translate-x-1/3 -translate-y-1/3 pointer-events-none z-0"></div>
        <div className="fixed bottom-0 right-0 w-125 h-125 rounded-full bg-chai-400/10 blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none z-0"></div>

        <div className="relative z-10 w-full max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 overflow-hidden">
            {/* Header */}
            <div className="bg-chai-800 px-5 sm:px-8 lg:px-10 py-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-chai-300 flex items-center justify-center shadow-warm">
                      <iconify-icon icon="lucide:coffee" className="text-white text-lg"></iconify-icon>
                    </div>
                    <span className="font-bold text-lg text-white tracking-tight">Buy Me A Chai</span>
                  </div>
                </div>
                <span className="text-xs text-chai-300 font-medium">Step {step} of 3</span>
              </div>
              {/* Progress */}
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((i) => (
                  <React.Fragment key={i}>
                    {i > 1 && <div className={`h-1 flex-1 rounded-full transition-all ${i <= step ? 'bg-chai-300' : 'bg-chai-600'}`} />}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                      i < step ? 'step-done' : i === step ? 'step-active' : 'step-inactive'
                    }`}>
                      {i < step ? <iconify-icon icon="lucide:check" className="text-sm"></iconify-icon> : i}
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-8 lg:p-10 max-w-2xl mx-auto">
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* STEP 1: IDENTITY */}
              {step === 1 && (
                <div className="animate-fade">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mx-auto mb-4">
                      <iconify-icon icon="lucide:user" className="text-2xl text-chai-500"></iconify-icon>
                    </div>
                    <h2 className="text-2xl font-bold text-chai-900 mb-2">Create Your Identity</h2>
                    <p className="text-sm text-chai-600">Choose a unique username that fans will use to find you</p>
                  </div>
                  <form className="space-y-5" onSubmit={handleStep1}>
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Username</label>
                      <div className="relative">
                        <div className="absolute mt-3 ml-4 text-chai-400 text-sm font-medium">@</div>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="sarahcreates"
                          className="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                          required
                        />
                      </div>
                      <p className="text-xs text-chai-500 mt-2">
                        Your page will be:{' '}
                        <span className="font-medium text-chai-700">{pageUrl}</span>
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Display Name</label>
                      <div className="relative">
                        <div className="absolute mt-3 ml-4 text-chai-400">
                          <iconify-icon icon="lucide:signature" className="text-base"></iconify-icon>
                        </div>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Sarah Creates"
                          className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Email</label>
                      <div className="relative">
                        <div className="absolute mt-3 ml-4 text-chai-400">
                          <iconify-icon icon="lucide:mail" className="text-base"></iconify-icon>
                        </div>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="sarah@example.com"
                          className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter a password"
                        className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                      />
                    </div>
                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 bg-chai-800 text-white rounded-xl font-semibold text-sm hover:bg-chai-900 transition-all shadow-soft hover:shadow-warm flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : null}
                        <span>{loading ? 'Saving...' : 'Continue'}</span>
                        {!loading && <iconify-icon icon="lucide:arrow-right" className="text-lg"></iconify-icon>}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* STEP 2: VISUALS */}
              {step === 2 && (
                <div className="animate-fade">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mx-auto mb-4">
                      <iconify-icon icon="lucide:image" className="text-2xl text-chai-500"></iconify-icon>
                    </div>
                    <h2 className="text-2xl font-bold text-chai-900 mb-2">Add Your Visuals</h2>
                    <p className="text-sm text-chai-600">Upload your profile picture and cover images</p>
                  </div>
                  <form className="space-y-5" onSubmit={handleStep2}>
                    {/* Profile Image Upload */}
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Profile Image</label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => profileInputRef.current?.click()}
                          className="file-input-wrapper px-4 py-3 rounded-xl border-2 border-dashed border-chai-300 bg-chai-50 text-chai-600 hover:bg-chai-100 transition-all flex-1 text-sm"
                        >
                          {profileImage ? 'Change Profile Image' : 'Browse Profile Image'}
                        </button>
                        <input
                          ref={profileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file, setProfileImage);
                          }}
                        />
                        {profileImage && (
                          <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-chai-300 shrink-0">
                            <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                      {profileImage && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="text"
                            value={profileImage}
                            onChange={(e) => setProfileImage(e.target.value)}
                            placeholder="Or enter URL"
                            className="flex-1 px-4 py-2 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white focus:border-chai-400"
                          />
                          <button
                            type="button"
                            onClick={() => setProfileImage('')}
                            className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                          >
                            <iconify-icon icon="lucide:x" className="text-lg"></iconify-icon>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Banner Image Upload */}
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Banner Image</label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => bannerInputRef.current?.click()}
                          className="file-input-wrapper px-4 py-3 rounded-xl border-2 border-dashed border-chai-300 bg-chai-50 text-chai-600 hover:bg-chai-100 transition-all flex-1 text-sm"
                        >
                          {bannerUrl ? 'Change Banner Image' : 'Browse Banner Image'}
                        </button>
                        <input
                          ref={bannerInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file, setBannerUrl);
                          }}
                        />
                        {bannerUrl && (
                          <div className="relative w-20 h-12 rounded-lg overflow-hidden border-2 border-chai-300 shrink-0">
                            <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                      {bannerUrl && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="text"
                            value={bannerUrl}
                            onChange={(e) => setBannerUrl(e.target.value)}
                            placeholder="Or enter URL"
                            className="flex-1 px-4 py-2 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white focus:border-chai-400"
                          />
                          <button
                            type="button"
                            onClick={() => setBannerUrl('')}
                            className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                          >
                            <iconify-icon icon="lucide:x" className="text-lg"></iconify-icon>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">
                        Bio <span className="text-chai-400 font-normal normal-case">(optional)</span>
                      </label>
                      <textarea
                        rows="3"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell your fans a little about yourself..."
                        className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 placeholder:text-chai-400 transition-all focus:bg-white resize-none"
                      ></textarea>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        disabled={loading}
                        className="flex-1 py-3.5 border-2 border-chai-200 text-chai-700 rounded-xl font-semibold text-sm hover:bg-chai-50 transition-all disabled:opacity-60"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 py-3.5 bg-chai-800 text-white rounded-xl font-semibold text-sm hover:bg-chai-900 transition-all shadow-soft hover:shadow-warm flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : null}
                        <span>{loading ? 'Saving...' : 'Continue'}</span>
                        {!loading && <iconify-icon icon="lucide:arrow-right" className="text-lg"></iconify-icon>}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* STEP 3: API KEYS */}
              {step === 3 && (
                <div className="animate-fade">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mx-auto mb-4">
                      <iconify-icon icon="lucide:key-round" className="text-2xl text-chai-500"></iconify-icon>
                    </div>
                    <h2 className="text-2xl font-bold text-chai-900 mb-2">Your API Keys</h2>
                    <p className="text-sm text-chai-600">Use these keys to integrate with your website or apps</p>
                  </div>
                  <div className="space-y-5">
                    {/* Client ID - Editable */}
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Client ID</label>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 relative">
                          <div className="absolute mt-3 ml-4 text-chai-400">
                            <iconify-icon icon="lucide:fingerprint" className="text-base"></iconify-icon>
                          </div>
                          <input
                            type="text"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                          />
                        </div>
                        <button
                          type="button"
                          className={`copy-btn shrink-0 w-11 h-11 rounded-xl border-2 border-chai-200 bg-white flex items-center justify-center transition-all ${
                            copySuccess.id ? 'bg-green-500 border-green-500 text-white' : ''
                          }`}
                          onClick={() => handleCopy(clientId, 'id')}
                        >
                          {copySuccess.id ? (
                            <iconify-icon icon="lucide:check" className="text-white"></iconify-icon>
                          ) : (
                            <iconify-icon icon="lucide:copy" className="text-chai-600"></iconify-icon>
                          )}
                        </button>
                      </div>
                      {copySuccess.id && (
                        <p className="text-xs text-green-600 mt-1">Copied to clipboard!</p>
                      )}
                    </div>

                    {/* Client Secret - Editable */}
                    <div>
                      <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Client Secret</label>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 relative">
                          <div className="absolute mt-3 ml-4 text-chai-400">
                            <iconify-icon icon="lucide:lock" className="text-base"></iconify-icon>
                          </div>
                          <input
                            type="text"
                            value={clientSecret}
                            onChange={(e) => setClientSecret(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 transition-all focus:bg-white"
                          />
                        </div>
                        <button
                          type="button"
                          className={`copy-btn shrink-0 w-11 h-11 rounded-xl border-2 border-chai-200 bg-white flex items-center justify-center transition-all ${
                            copySuccess.secret ? 'bg-green-500 border-green-500 text-white' : ''
                          }`}
                          onClick={() => handleCopy(clientSecret, 'secret')}
                        >
                          {copySuccess.secret ? (
                            <iconify-icon icon="lucide:check" className="text-white"></iconify-icon>
                          ) : (
                            <iconify-icon icon="lucide:copy" className="text-chai-600"></iconify-icon>
                          )}
                        </button>
                      </div>
                      {copySuccess.secret && (
                        <p className="text-xs text-green-600 mt-1">Copied to clipboard!</p>
                      )}
                      <p className="text-xs text-chai-500 mt-2 flex items-center gap-1">
                        <iconify-icon icon="lucide:eye-off" className="text-xs"></iconify-icon>
                        Never share your Client Secret publicly.
                      </p>
                    </div>

                    <div className="bg-chai-100/50 rounded-2xl p-4">
                      <div className="flex items-start gap-3">
                        <iconify-icon icon="lucide:shield" className="text-chai-500 text-lg shrink-0"></iconify-icon>
                        <div>
                          <p className="text-sm font-semibold text-chai-800">Keep your keys safe</p>
                          <p className="text-xs text-chai-600 leading-relaxed mt-1">
                            Never share your Client Secret in public repositories or client-side code. You can
                            regenerate these keys anytime from your dashboard.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        disabled={loading}
                        className="flex-1 py-3.5 border-2 border-chai-200 text-chai-700 rounded-xl font-semibold text-sm hover:bg-chai-50 transition-all disabled:opacity-60"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={handleStep3}
                        disabled={loading}
                        className="flex-1 py-3.5 bg-chai-800 text-white rounded-xl font-semibold text-sm hover:bg-chai-900 transition-all shadow-soft hover:shadow-warm flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loading ? (
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : null}
                        <span>{loading ? 'Completing...' : 'Save & Go to Dashboard'}</span>
                        {!loading && <iconify-icon icon="lucide:check" className="text-lg"></iconify-icon>}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PageSetting;