'use client';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import Script from 'next/script';
import { Icon } from '@iconify-icon/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

const dashboard = () => {
  // ============================================
  // 1. ALL HOOKS FIRST (in the same order every render)
  // ============================================

  // Router and Session hooks
  const router = useRouter();
  const { data: session, status, update } = useSession();

  // State hooks
  const [profileData, setProfileData] = useState({
    displayName: '',
    username: '',
    pageSlug: '',
    email: '',
    bio: '',
    profileImage: '',
    coverImage: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [dashboardStats, setDashboardStats] = useState({
    availableBalance: 0,
    totalEarnings: 0,
    totalSupporters: 0,
    pageViews: 0,
    recentSupporters: [],
    donationBreakdown: { oneChai: 0, threeChai: 0, fivePlusChai: 0 },
    monthlyEarnings: [1200, 2100, 1800, 4500, 2800, 7200, 3500, 6100, 2400, 9200, 5800, 8100],
    peakDay: 'Saturday',
  });
  const [supporterList, setSupporterList] = useState([]);
  const [goals, setGoals] = useState([]);

  // Effect hooks
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/authentication');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.onboardingCompleted === false) {
      router.replace('/signup');
    }
  }, [status, session, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchProfileData();
    }
  }, [status]);

  // Password change form event listener
  useEffect(() => {
    const form = document.getElementById('change-password-form');
    if (form) {
      form.addEventListener('submit', handlePasswordChange);
    }
    return () => {
      if (form) {
        form.removeEventListener('submit', handlePasswordChange);
      }
    };
  }, []);

  // ============================================
  // 2. CONDITIONAL RETURN AFTER ALL HOOKS
  // ============================================

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-chai-100 flex items-center justify-center">
        <div className="text-chai-700 text-lg font-medium">Loading dashboard...</div>
      </div>
    );
  }

  // ============================================
  // 3. FUNCTION DEFINITIONS
  // ============================================

  const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
  const formatNumber = (value) => Number(value || 0).toLocaleString('en-IN');
  const getInitials = (name = 'User') => name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();

  const createGoal = async () => {
    const titleInput = document.getElementById('goal-title');
    const amountInput = document.getElementById('goal-amount');
    const descriptionInput = document.getElementById('goal-description');

    const title = titleInput?.value?.trim();
    const amount = Number(amountInput?.value || 0);
    const description = descriptionInput?.value?.trim();

    if (!title || !amount || amount <= 0) {
      showToast('Please enter a valid goal title and target amount.', 'error');
      return;
    }

    try {
      const payload = {
        goals: [
          {
            title,
            targetAmount: amount,
            description: description || 'A meaningful milestone for your creator journey.',
            currentAmount: 0,
            createdAt: new Date().toISOString(),
          },
          ...goals,
        ],
      };

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        const latestGoals = Array.isArray(data.user?.goals) ? data.user.goals : (Array.isArray(payload.goals) ? payload.goals : []);
        setGoals(latestGoals);
        closeModal('goal-modal');
        showToast('Goal created successfully!', 'success');
        await fetchProfileData();
      } else {
        const error = await response.json().catch(() => ({}));
        showToast(error.error || 'Failed to create goal', 'error');
      }
    } catch (error) {
      showToast('An error occurred while creating your goal.', 'error');
    }
  };

  const handleWithdraw = async () => {
    const amountInput = document.getElementById('withdraw-amount');
    const amount = Number(amountInput?.value || 0);

    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Please enter a valid amount to withdraw.', 'error');
      return;
    }

    if (amount > Number(dashboardStats.availableBalance || 0)) {
      showToast('You do not have enough available balance for this withdrawal.', 'error');
      return;
    }

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ withdrawAmount: amount }),
      });

      if (response.ok) {
        const data = await response.json();
        setDashboardStats((prev) => ({
          ...prev,
          availableBalance: data.user?.availableBalance ?? Math.max(0, prev.availableBalance - amount),
        }));
        closeModal('withdraw-modal');
        showToast(`Withdrawal successful. ₹${amount} was deducted from your balance.`, 'success');
        await fetchProfileData();
      } else {
        const error = await response.json().catch(() => ({}));
        showToast(error.error || 'Failed to process withdrawal', 'error');
      }
    } catch (error) {
      showToast('An error occurred while processing your withdrawal.', 'error');
    }
  };

  // Fetch profile data
  const fetchProfileData = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        const stats = data.stats || {};
        const supporters = Array.isArray(stats.recentSupporters) ? stats.recentSupporters : [];
        const savedGoals = Array.isArray(data.user?.goals || stats.goals) ? (data.user?.goals || stats.goals) : [];

        setProfileData({
          displayName: data.user.displayName || data.user.name || '',
          username: data.user.username || '',
          pageSlug: data.user.pageSlug || '',
          email: data.user.email || '',
          bio: data.user.bio || '',
          profileImage: data.user.profileImage || data.user.image || '',
          coverImage: data.user.coverImage || '',
        });
        setDashboardStats({
          availableBalance: stats.availableBalance || 0,
          totalEarnings: stats.totalEarnings || 0,
          totalSupporters: stats.totalSupporters || 0,
          pageViews: stats.pageViews || 0,
          recentSupporters: supporters,
          donationBreakdown: stats.donationBreakdown || { oneChai: 0, threeChai: 0, fivePlusChai: 0 },
          monthlyEarnings: stats.monthlyEarnings || [1200, 2100, 1800, 4500, 2800, 7200, 3500, 6100, 2400, 9200, 5800, 8100],
          peakDay: stats.peakDay || 'Saturday',
        });
        setSupporterList(supporters);
        setGoals(savedGoals);

        // Update form fields
        const displayNameEl = document.getElementById('profile-displayName');
        const usernameEl = document.getElementById('profile-username');
        const pageSlugEl = document.getElementById('profile-pageSlug');
        const emailEl = document.getElementById('profile-email');
        const bioEl = document.getElementById('profile-bio');
        const avatarEl = document.getElementById('profile-avatar');

        if (displayNameEl) displayNameEl.value = data.user.displayName || data.user.name || '';
        if (usernameEl) usernameEl.value = data.user.username || '';
        if (pageSlugEl) pageSlugEl.value = data.user.pageSlug || '';
        if (emailEl) emailEl.value = data.user.email || '';
        if (bioEl) bioEl.value = data.user.bio || '';
        if (avatarEl) avatarEl.src = data.user.profileImage || data.user.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Creator&backgroundColor=F5F1E8';
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  // Save profile settings
  const saveProfileSettings = async () => {
    setIsSaving(true);
    setSaveStatus('saving');

    try {
      const formData = {
        displayName: document.getElementById('profile-displayName')?.value || '',
        username: document.getElementById('profile-username')?.value || '',
        pageSlug: document.getElementById('profile-pageSlug')?.value || '',
        bio: document.getElementById('profile-bio')?.value || '',
      };

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        setProfileData(data.user);
        setSaveStatus('success');
        showToast('Profile updated successfully!', 'success');

        // Update session
        await update();

        // Update displayed name
        const userNameElement = document.querySelector('h2.text-chai-600');
        if (userNameElement) {
          userNameElement.textContent = `Good Morning, ${data.user.displayName || data.user.name}!`;
        }
      } else {
        const error = await response.json();
        setSaveStatus('error');
        showToast(error.error || 'Failed to update profile', 'error');
      }
    } catch (error) {
      setSaveStatus('error');
      showToast('An error occurred while saving', 'error');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Handle profile photo upload
  const handleProfilePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result;

        const response = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileImage: base64String }),
        });

        if (response.ok) {
          const data = await response.json();
          const avatarEl = document.getElementById('profile-avatar');
          if (avatarEl) avatarEl.src = data.user.profileImage;
          showToast('Profile photo updated!', 'success');
          await update();
        } else {
          showToast('Failed to update photo', 'error');
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      showToast('Error uploading photo', 'error');
    }
  };

  // Open profile photo upload
  const openProfilePhotoUpload = () => {
    const uploadEl = document.getElementById('profile-photo-upload');
    if (uploadEl) uploadEl.click();
  };

  // Open change password modal
  const openChangePasswordModal = () => {
    const modal = document.getElementById('change-password-modal');
    if (modal) {
      modal.classList.remove('hidden');
      const form = document.getElementById('change-password-form');
      if (form) form.reset();
    } else {
      showToast('Password change modal is unavailable right now.', 'error');
    }
  };

  // Open delete account modal
  const openDeleteAccountModal = () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone!')) {
      deleteAccount();
    }
  };

  // Delete account
  const deleteAccount = async () => {
    try {
      const response = await fetch('/api/user/delete', {
        method: 'DELETE',
      });

      if (response.ok) {
        showToast('Account deleted successfully', 'success');
        await signOut({ callbackUrl: '/', redirect: true });
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(errorData.error || 'Failed to delete account', 'error');
      }
    } catch (error) {
      showToast('Error deleting account', 'error');
    }
  };

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    const newPassword = document.getElementById('new-password')?.value || '';
    const confirmPassword = document.getElementById('confirm-password')?.value || '';

    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        showToast('Password updated successfully!', 'success');
        closeModal('change-password-modal');
        const form = document.getElementById('change-password-form');
        if (form) form.reset();
      } else {
        showToast(data.error || 'Failed to update password', 'error');
      }
    } catch (error) {
      showToast('Error updating password', 'error');
    }
  };

  // Page switching
  const switchPage = (page) => {
    document.querySelectorAll('[id^="page-"]').forEach(el => {
      el.classList.add('hidden');
      el.classList.remove('page-transition');
    });

    const target = document.getElementById('page-' + page);
    if (target) {
      target.classList.remove('hidden');
      void target.offsetWidth;
      target.classList.add('page-transition');
    }

    document.querySelectorAll('.sidebar-link').forEach(el => el.classList.remove('active'));
    const menuItem = document.getElementById('menu-' + page);
    if (menuItem) menuItem.classList.add('active');
    if (window.innerWidth < 768) toggleMobileSidebar();
  };

  // Toggle mobile sidebar
  const toggleMobileSidebar = () => {
    const sidebar = document.getElementById('sidebar-content');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (!sidebar) return;
    const open = sidebar.classList.toggle('flex');
    sidebar.classList.toggle('hidden');
    if (backdrop) {
      if (open) {
        backdrop.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      } else {
        backdrop.classList.add('hidden');
        document.body.style.overflow = '';
      }
    }
  };

  // Modal functions
  const closeModal = (id) => {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('hidden');
    }
  };

  const openShareModal = () => {
    const modal = document.getElementById('share-modal');
    if (modal) modal.classList.remove('hidden');
  };

  const openWithdrawModal = () => {
    const modal = document.getElementById('withdraw-modal');
    if (modal) modal.classList.remove('hidden');
  };

  const openGoalModal = () => {
    const modal = document.getElementById('goal-modal');
    if (modal) modal.classList.remove('hidden');
  };

  const openEditProfile = () => {
    const modal = document.getElementById('edit-profile-modal');
    if (modal) modal.classList.remove('hidden');
  };

  const openLogoutModal = () => {
    const modal = document.getElementById('logout-modal');
    if (modal) modal.classList.remove('hidden');
  };

  const openAddWidget = () => {
    showToast('Widget gallery opened (premium feature)', 'info');
  };

  const openPreview = () => {
    const pageLinkEl = document.getElementById('page-link-text');
    const pageText = pageLinkEl?.textContent || '';
    const slugMatch = pageText.match(/\/([^\/]+)$/);
    const slug = slugMatch ? slugMatch[1] : null;

    if (slug && slug !== 'yourname') {
      const origin = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_APP_URL || '';
      const absoluteUrl = `${origin}/${slug}`;
      // Use direct navigation instead of popup to avoid popup blockers
      window.location.href = absoluteUrl;
    } else {
      showToast('Set up your creator page first to preview it.', 'error');
    }
  };

  // Copy to clipboard
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard!', 'success');
    } catch (error) {
      showToast('Could not copy link.', 'error');
    }
  };

  const copyPageLink = (text) => {
    copyToClipboard(text || 'bymeachai.com/sarahcreates');
  };

  // Toggle switch
  const toggleSwitch = (label) => {
    const input = label.querySelector('input');
    if (!input) return;
    input.checked = !input.checked;
    const state = input.checked ? 'enabled' : 'disabled';
    const nameElement = label.closest('.flex')?.querySelector('h4');
    const name = nameElement?.textContent || 'Option';
    showToast(name + ' ' + state, 'success');
  };

  // Theme switcher
  const changeTheme = (color, event) => {
    document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('ring-2', 'ring-offset-2', 'ring-chai-500'));
    if (event?.target) {
      event.target.classList.add('ring-2', 'ring-offset-2', 'ring-chai-500');
    }
    showToast('Theme updated to ' + color, 'success');
  };

  // Widget controls
  const minimizeWidget = (btn) => {
    const widget = btn.closest('.bg-white');
    if (!widget) return;
    const content = widget.querySelector('.h-64, .space-y-4:not(.absolute)');
    if (content) {
      content.style.display = content.style.display === 'none' ? '' : 'none';
      showToast('Widget minimized', 'info');
    }
  };

  const closeWidget = (btn) => {
    const widget = btn.closest('.bg-white');
    if (!widget) return;
    widget.style.opacity = '0';
    widget.style.transform = 'scale(0.95)';
    widget.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      widget.style.display = 'none';
      showToast('Widget removed', 'info');
    }, 300);
  };

  // Toast notification
  const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const colors = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      info: 'bg-chai-50 border-chai-200 text-chai-800',
    };
    const icons = {
      success: 'lucide:check-circle',
      error: 'lucide:alert-circle',
      info: 'lucide:info',
    };
    toast.className = 'toast-enter flex items-center gap-3 px-4 py-3 rounded-xl border shadow-soft ' + (colors[type] || colors.info);
    toast.innerHTML = '<iconify-icon icon="' + (icons[type] || icons.info) + '" class="text-lg shrink-0"></iconify-icon><span class="text-sm font-medium">' + message + '</span>';
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.remove('toast-enter');
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // ============================================
  // 4. DERIVED VALUES
  // ============================================

  const userName = session?.user?.displayName || session?.user?.name || session?.user?.email?.split('@')[0] || 'Creator';
  const pageSlug = session?.user?.pageSlug || session?.user?.username || (session?.user?.name
    ? session.user.name.toLowerCase().replace(/\s+/g, '')
    : 'creator');
  const pageLink = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/${pageSlug}`;
  const avatarSrc = session?.user?.profileImage || session?.user?.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Creator&backgroundColor=F5F1E8';
  const avatarAlt = `${userName} avatar`;

  // ============================================
  // 5. RENDER
  // ============================================

  const breakdown = dashboardStats.donationBreakdown || { oneChai: 0, threeChai: 0, fivePlusChai: 0 };
  const breakdownTotal = breakdown.oneChai + breakdown.threeChai + breakdown.fivePlusChai || 1;
  const breakdownPercentages = {
    oneChai: Math.round((breakdown.oneChai / breakdownTotal) * 100),
    threeChai: Math.round((breakdown.threeChai / breakdownTotal) * 100),
    fivePlusChai: Math.round((breakdown.fivePlusChai / breakdownTotal) * 100),
  };
  const averageDonation = dashboardStats.totalSupporters > 0 ? dashboardStats.totalEarnings / dashboardStats.totalSupporters : 0;
  const conversionRate = dashboardStats.pageViews > 0 ? (dashboardStats.totalSupporters / dashboardStats.pageViews) * 100 : 0;
  const monthlyChartMax = Math.max(...(dashboardStats.monthlyEarnings || []), 1);
  const monthlyChartBars = (dashboardStats.monthlyEarnings || []).map((amount) => ({
    value: amount,
    height: `${Math.max(10, Math.round((amount / monthlyChartMax) * 100))}%`,
  }));
  const recentSupportersPreview = supporterList.slice(0, 3);
  const supportersList = supporterList.slice(0, 8);

  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Creator Dashboard — Buy Me A Chai</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      <style>
        {`
          html {
            scroll-behavior: smooth;
          }

          body {
            font-family: 'Poppins', sans-serif;
            background-color: #FDFBF7;
          }

          .grain-overlay {
            background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
            opacity: 0.03;
            pointer-events: none;
          }

          .drag-handle {
            cursor: grab;
          }

          .drag-handle:active {
            cursor: grabbing;
          }

          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }

          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #EBE3D5;
            border-radius: 10px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #D4A574;
          }

          .page-transition {
            animation: fadeSlide 0.3s ease-out forwards;
          }

          @keyframes fadeSlide {
            from {
              opacity: 0;
              transform: translateY(12px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .toast-enter {
            animation: toastIn 0.4s ease-out forwards;
          }

          .toast-exit {
            animation: toastOut 0.3s ease-in forwards;
          }

          @keyframes toastIn {
            from {
              opacity: 0;
              transform: translateX(100%);
            }

            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes toastOut {
            from {
              opacity: 1;
              transform: translateX(0);
            }

            to {
              opacity: 0;
              transform: translateX(100%);
            }
          }

          .modal-enter {
            animation: modalIn 0.25s ease-out forwards;
          }

          @keyframes modalIn {
            from {
              opacity: 0;
              transform: scale(0.96);
            }

            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          .sidebar-link {
            transition: all 0.2s ease;
          }

          .sidebar-link.active {
            background-color: #F5F1E8;
            color: #2D2520;
            font-weight: 600;
          }

          .sidebar-link:not(.active):hover {
            background-color: #FDFBF7;
            color: #2D2520;
          }

          .toggle-track {
            transition: background-color 0.2s;
          }

          .toggle-thumb {
            transition: transform 0.2s;
          }
        `}
      </style>

      <div className="min-h-screen flex bg-[#F1E6DD] flex-col md:flex-row relative overflow-hidden">
        <div className="grain-overlay fixed inset-0 z-50"></div>

        <aside
          id="sidebar"
          className="w-full md:w-64 lg:w-72 bg-[white] border-r border-chai-200/50 flex flex-col fixed md:relative h-auto md:h-screen z-40 transition-all duration-300"
        >
          <div className="flex md:hidden items-center justify-between p-4 border-b border-chai-200/50">
            <Link href="#" id="nav-logo-mobile" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-chai-300 flex items-center justify-center shadow-warm">
                <Icon icon="lucide:coffee" className="text-white text-base" />
              </div>
              <span className="font-bold text-lg text-chai-800">Dashboard</span>
            </Link>
            <button
              id="mobile-menu-toggle"
              className="p-2 text-chai-600 hover:text-chai-800"
              onClick={() => toggleMobileSidebar()}
            >
              <Icon icon="lucide:menu" className="text-2xl" />
            </button>
          </div>
          <div id="sidebar-content" className="hidden md:flex flex-col flex-1 overflow-y-auto custom-scrollbar max-h-[calc(100vh-4rem)] md:max-h-none">
            <div className="p-6 hidden md:block">
              <Link href="/" id="nav-logo-desktop" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-chai-300 flex items-center justify-center shadow-warm">
                  <Icon icon="lucide:coffee" className="text-white text-xl" />
                </div>
                <span className="font-bold text-xl text-chai-800 tracking-tight">Buy Me A Chai</span>
              </Link>
            </div>
            <nav className="px-4 py-2 flex-1 space-y-1">
              <Link
                href="#"
                onClick={() => switchPage('dashboard')}
                id="menu-dashboard"
                className="sidebar-link active flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:layout-dashboard" className="text-xl" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="#"
                onClick={() => switchPage('analytics')}
                id="menu-analytics"
                className="sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:bar-chart-2" className="text-xl" />
                <span>Analytics</span>
              </Link>
              <Link
                href="#"
                onClick={() => switchPage('supporters')}
                id="menu-supporters"
                className="sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:heart" className="text-xl" />
                <span>Supporters</span>
                <span className="ml-auto bg-chai-300 text-white text-xs font-bold px-2 py-0.5 rounded-full">New</span>
              </Link>
              <Link
                href="/goals"
                className="sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:target" className="text-xl" />
                <span>Goals</span>
              </Link>
              <Link
                href="/pagesetting"
                className="sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:sliders" className="text-xl" />
                <span>Page Settings</span>
              </Link>
            </nav>
            <div className="p-4 mt-auto border-t border-chai-200/50">
              <Link
                href="#"
                onClick={() => switchPage('account-settings')}
                id="menu-account"
                className="sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl text-chai-600 font-medium"
              >
                <Icon icon="lucide:settings" className="text-xl" />
                <span>Account Settings</span>
              </Link>
              <div
                onClick={() => openLogoutModal()}
                id="menu-logout"
                className="flex cursor-pointer items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 font-medium transition-colors mt-1"
              >
                <Icon icon="lucide:log-out" className="text-xl" />
                <span>Log Out</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile sidebar backdrop */}
        <div
          id="sidebar-backdrop"
          className="hidden md:hidden fixed inset-0 z-30 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => toggleMobileSidebar()}
        ></div>

        <main className="flex-1 flex flex-col h-screen overflow-hidden md:ml-0">
          <header className="bg-white border-b border-chai-200/50 px-6 lg:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-30">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-chai-200 border-2 border-white shadow-soft overflow-hidden">
                  <img
                    src={avatarSrc}
                    alt={avatarAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <div>
                  <h2 className="text-chai-600 font-sans text-2xl md:text-4xl font-bold break-words">Good Morning, {userName}!</h2>
                </div>
                <div className="flex items-center gap-2 text-sm text-chai-600">
                  <span id="page-link-text">{pageLink}</span>
                  <button
                    onClick={() => copyPageLink(pageLink)}
                    className="text-chai-400 hover:text-chai-600 transition-colors"
                    id="btn-copy-link"
                  >
                    <Icon icon="lucide:copy" className="text-sm" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                id="btn-preview-page"
                onClick={() => openPreview()}
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-chai-50 text-chai-700 font-medium rounded-xl hover:bg-chai-100 transition-colors border border-chai-200"
              >
                <Icon icon="lucide:external-link" className="text-lg" />
                <span>View Page</span>
              </button>
              <button
                id="btn-share-page"
                onClick={() => openShareModal()}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-colors shadow-soft hover:shadow-soft-lg"
              >
                <Icon icon="lucide:share-2" className="text-lg" />
                <span>Share</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar bg-chai-50/50 relative">
            <div className="max-w-7xl mx-auto">

              <div id="page-dashboard" className="page-transition">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Available Balance</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <Icon icon="lucide:wallet" className="text-chai-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{formatCurrency(dashboardStats.availableBalance)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-green-600 font-medium flex items-center">
                        <Icon icon="lucide:trending-up" className="mr-1" />12%
                      </span>
                      <span className="text-chai-500">vs last month</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Total Earnings</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <Icon icon="lucide:indian-rupee" className="text-chai-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{formatCurrency(dashboardStats.totalEarnings)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-chai-500">Lifetime</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Active Supporters</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <Icon icon="lucide:users" className="text-chai-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{formatNumber(dashboardStats.totalSupporters)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-green-600 font-medium flex items-center">
                        <iconify-icon icon="lucide:trending-up" className="mr-1"></iconify-icon>5
                      </span>
                      <span className="text-chai-500">new this week</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Page Views</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <Icon icon="lucide:eye" className="text-chai-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{formatNumber(dashboardStats.pageViews)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-red-500 font-medium flex items-center">
                        <iconify-icon icon="lucide:trending-down" className="mr-1"></iconify-icon>2%
                      </span>
                      <span className="text-chai-500">vs last month</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-chai-900">Overview Dashboard</h2>
                    <p className="text-sm text-chai-600 mt-1">Drag and drop cards to customize your view.</p>
                  </div>
                  <button
                    onClick={() => openAddWidget()}
                    className="flex items-center justify-center gap-2 text-sm font-medium text-chai-600 hover:text-chai-800 transition-colors bg-white px-4 py-2 rounded-xl border border-chai-200 shadow-sm"
                  >
                    <iconify-icon icon="lucide:plus-circle"></iconify-icon>Add Widget
                  </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                  <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                    <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50 relative group">
                      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => showToast('Earnings refreshed', 'success')}
                          className="p-1.5 text-chai-400 hover:text-chai-800 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:refresh-cw"></iconify-icon>
                        </button>
                        <button
                          onClick={(e) => minimizeWidget(e.currentTarget)}
                          className="p-1.5 text-chai-400 hover:text-chai-800 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:minimize-2"></iconify-icon>
                        </button>
                        <button
                          onClick={(e) => closeWidget(e.currentTarget)}
                          className="p-1.5 text-chai-400 hover:text-red-500 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:x"></iconify-icon>
                        </button>
                      </div>
                      <div className="flex items-center gap-3 mb-6 drag-handle">
                        <iconify-icon icon="lucide:grip-vertical" className="text-chai-300 text-xl"></iconify-icon>
                        <h3 className="text-lg font-bold text-chai-900">Earnings Overview</h3>
                        <span className="text-xs text-chai-400 ml-auto mr-12 lg:mr-24">Updated 2 mins ago</span>
                      </div>
                      <div className="h-64 w-full bg-chai-50/50 rounded-2xl border border-chai-100 flex items-end p-4 gap-2 relative overflow-hidden">
                        <div className="absolute left-4 top-4 bottom-8 flex flex-col justify-between text-xs text-chai-400">
                          <span>₹1.5k</span><span>₹1.0k</span><span>₹500</span><span>₹0</span>
                        </div>
                        <div className="absolute left-16 right-4 top-6 border-b border-chai-200/50 border-dashed"></div>
                        <div className="absolute left-16 right-4 top-1/2 border-b border-chai-200/50 border-dashed -translate-y-4"></div>
                        <div className="absolute left-16 right-4 bottom-10 border-b border-chai-200/50 border-dashed"></div>
                        <div className="flex-1 flex items-end justify-around pl-12 pb-6">
                          <div className="w-8 lg:w-12 bg-chai-200 rounded-t-lg h-24 hover:bg-chai-300 transition-colors relative group">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹450</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-200 rounded-t-lg h-16 hover:bg-chai-300 transition-colors relative group">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹300</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-300 rounded-t-lg h-32 hover:bg-chai-400 transition-colors relative group shadow-warm">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹600</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-200 rounded-t-lg h-12 hover:bg-chai-300 transition-colors relative group">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹200</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-400 rounded-t-lg h-48 hover:bg-chai-500 transition-colors relative group shadow-warm">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹950</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-200 rounded-t-lg h-20 hover:bg-chai-300 transition-colors relative group">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹400</div>
                          </div>
                          <div className="w-8 lg:w-12 bg-chai-500 rounded-t-lg h-56 hover:bg-chai-600 transition-colors relative group shadow-warm">
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹1.2k</div>
                          </div>
                        </div>
                        <div className="absolute bottom-1 left-16 right-4 flex justify-around text-xs text-chai-500 font-medium">
                          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                        </div>
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-chai-100 pt-4">
                        <div>
                          <p className="text-sm text-chai-500">Ready to withdraw</p>
                          <p className="text-lg font-bold text-chai-900">{formatCurrency(dashboardStats.availableBalance)}</p>
                        </div>
                        <button
                          onClick={() => openWithdrawModal()}
                          className="w-full sm:w-auto px-5 py-2.5 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft text-sm"
                        >
                          Withdraw Funds
                        </button>
                      </div>
                    </div>
                    <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50 relative group">
                      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => showToast('Supporters refreshed', 'success')}
                          className="p-1.5 text-chai-400 hover:text-chai-800 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:refresh-cw"></iconify-icon>
                        </button>
                        <button
                          onClick={(e) => minimizeWidget(e.currentTarget)}
                          className="p-1.5 text-chai-400 hover:text-chai-800 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:minimize-2"></iconify-icon>
                        </button>
                        <button
                          onClick={(e) => closeWidget(e.currentTarget)}
                          className="p-1.5 text-chai-400 hover:text-red-500 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:x"></iconify-icon>
                        </button>
                      </div>
                      <div className="flex items-center gap-3 mb-6 drag-handle">
                        <iconify-icon icon="lucide:grip-vertical" className="text-chai-300 text-xl"></iconify-icon>
                        <h3 className="text-lg font-bold text-chai-900">Recent Supporters</h3>
                        <Link
                          href="#"
                          onClick={() => switchPage('supporters')}
                          className="text-sm text-chai-600 hover:text-chai-800 ml-auto mr-12 lg:mr-24 font-medium"
                        >
                          View All
                        </Link>
                      </div>
                      <div className="space-y-4">
                        {recentSupportersPreview.length > 0 ? recentSupportersPreview.map((supporter, index) => (
                          <div key={`${supporter.name}-${index}`} className="flex items-start gap-4 p-4 rounded-2xl bg-chai-50/50 border border-chai-100 hover:bg-chai-50 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-chai-200 flex items-center justify-center shrink-0">
                              <span className="font-bold text-chai-700">{getInitials(supporter.name)}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-bold text-chai-900 truncate">
                                  {supporter.name || 'Anonymous'} <span className="text-chai-500 font-normal text-sm">bought {supporter.chaiCount || 1} chai</span>
                                </h4>
                                <span className="font-bold text-chai-900">{formatCurrency(supporter.amount || 0)}</span>
                              </div>
                              <p className="text-sm text-chai-700 bg-white p-3 rounded-xl border border-chai-200 inline-block relative mt-1">
                                <span className="absolute -top-1.5 left-4 w-3 h-3 bg-white border-t border-l border-chai-200 rotate-45"></span>
                                &quot;{supporter.message || 'Thank you for the support!'}&quot;
                              </p>
                              <p className="text-xs text-chai-400 mt-2">{supporter.date || 'Recently'}</p>
                            </div>
                          </div>
                        )) : (
                          <div className="flex items-start gap-4 p-4 rounded-2xl bg-chai-50/50 border border-chai-100">
                            <div className="w-10 h-10 rounded-full bg-chai-200 flex items-center justify-center shrink-0">
                              <iconify-icon icon="lucide:user" className="text-chai-600"></iconify-icon>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-chai-900">No supporters yet</h4>
                              <p className="text-sm text-chai-500 mt-1">Your first supporter will appear here.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6 lg:space-y-8">
                    <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50 relative group">
                      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => minimizeWidget(e.currentTarget)}
                          className="p-1.5 text-chai-400 hover:text-chai-800 rounded bg-chai-50"
                        >
                          <iconify-icon icon="lucide:minimize-2"></iconify-icon>
                        </button>
                      </div>
                      <div className="flex items-center gap-3 mb-6 drag-handle">
                        <iconify-icon icon="lucide:grip-vertical" className="text-chai-300 text-xl"></iconify-icon>
                        <h3 className="text-lg font-bold text-chai-900">Donation Breakdown</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-chai-700 font-medium">1 Chai ({formatCurrency(50)})</span>
                            <span className="text-chai-500">{breakdownPercentages.oneChai}%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2.5">
                            <div className="bg-chai-400 h-2.5 rounded-full" style={{ width: `${breakdownPercentages.oneChai}%` }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-chai-700 font-medium">3 Chai ({formatCurrency(150)})</span>
                            <span className="text-chai-500">{breakdownPercentages.threeChai}%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2.5">
                            <div className="bg-chai-500 h-2.5 rounded-full" style={{ width: `${breakdownPercentages.threeChai}%` }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-chai-700 font-medium">5+ Chai ({formatCurrency(250)})</span>
                            <span className="text-chai-500">{breakdownPercentages.fivePlusChai}%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2.5">
                            <div className="bg-chai-600 h-2.5 rounded-full" style={{ width: `${breakdownPercentages.fivePlusChai}%` }}></div>
                          </div>
                        </div>
                      </div>
                      <Link
                        href="#"
                        onClick={() => switchPage('analytics')}
                        className="block text-center text-sm text-chai-600 font-medium hover:text-chai-800 mt-6"
                      >
                        View detailed analytics
                      </Link>
                    </div>
                    <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50 border-dashed relative group">
                      <div className="flex items-center gap-3 mb-4 drag-handle">
                        <iconify-icon icon="lucide:grip-vertical" className="text-chai-200 text-xl"></iconify-icon>
                        <h3 className="text-lg font-bold text-chai-400">Goals</h3>
                      </div>
                      {goals.length > 0 ? (
                        <div className="space-y-4">
                          {goals.map((goal, index) => {
                            const progress = Math.min(100, Math.round(((goal.currentAmount || 0) / Math.max(goal.targetAmount || 1, 1)) * 100));
                            return (
                              <div key={`${goal.title}-${index}`} className="rounded-2xl border border-chai-200 bg-chai-50 p-4 text-left">
                                <div className="flex items-center justify-between gap-3 mb-2">
                                  <h4 className="font-bold text-chai-900">{goal.title}</h4>
                                  <span className="text-sm font-semibold text-chai-700">{formatCurrency(goal.targetAmount || 0)}</span>
                                </div>
                                <p className="text-sm text-chai-600 mb-3">{goal.description || 'A meaningful milestone for your creator journey.'}</p>
                                <div className="w-full bg-white rounded-full h-2.5 overflow-hidden">
                                  <div className="bg-chai-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <div className="flex items-center justify-between mt-2 text-xs text-chai-500">
                                  <span>{progress}% funded</span>
                                  <span>{formatCurrency(goal.currentAmount || 0)} raised</span>
                                </div>
                              </div>
                            );
                          })}
                          <button
                            onClick={() => openGoalModal()}
                            className="w-full px-4 py-2 bg-white border-2 border-chai-200 text-chai-700 font-medium rounded-xl hover:border-chai-400 transition-colors text-sm"
                          >
                            Add Another Goal
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <div className="w-12 h-12 rounded-full bg-chai-50 flex items-center justify-center mx-auto mb-3">
                            <iconify-icon icon="lucide:target" className="text-chai-300 text-xl"></iconify-icon>
                          </div>
                          <p className="text-sm text-chai-500 mb-4">
                            You haven&apos;t set any financial goals yet. Goals encourage more support!
                          </p>
                          <button
                            onClick={() => openGoalModal()}
                            className="px-4 py-2 bg-white border-2 border-chai-200 text-chai-700 font-medium rounded-xl hover:border-chai-400 transition-colors text-sm"
                          >
                            Set a Goal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div id="page-analytics" className="hidden page-transition">
                <h2 className="text-2xl font-bold text-chai-900 mb-2">Analytics</h2>
                <p className="text-sm text-chai-600 mb-8">Detailed insights into your earnings and supporter activity.</p>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Avg. Donation</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <iconify-icon icon="lucide:coins" className="text-chai-600"></iconify-icon>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{formatCurrency(averageDonation)}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-green-600 font-medium">↑ 8%</span>
                      <span className="text-chai-500">vs last month</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Conversion Rate</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <iconify-icon icon="lucide:percent" className="text-chai-600"></iconify-icon>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{conversionRate.toFixed(1)}%</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-green-600 font-medium">↑ 1.2%</span>
                      <span className="text-chai-500">vs last month</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-chai-600">Peak Day</h3>
                      <div className="w-8 h-8 rounded-lg bg-chai-100 flex items-center justify-center">
                        <iconify-icon icon="lucide:calendar" className="text-chai-600"></iconify-icon>
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-chai-900">{dashboardStats.peakDay}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="text-chai-500">Most active day</span>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50 mb-8">
                  <h3 className="text-lg font-bold text-chai-900 mb-4">Monthly Earnings</h3>
                  <div className="h-72 w-full bg-chai-50/50 rounded-2xl border border-chai-100 flex items-end p-3 sm:p-6 gap-1.5 sm:gap-3 relative overflow-hidden">
                    <div className="absolute left-2 sm:left-4 top-4 bottom-8 flex flex-col justify-between text-[10px] sm:text-xs text-chai-400">
                      <span>₹15k</span><span>₹10k</span><span>₹5k</span><span>₹0</span>
                    </div>
                    <div className="absolute left-10 sm:left-14 right-3 sm:right-6 top-6 border-b border-chai-200/50 border-dashed"></div>
                    <div className="absolute left-10 sm:left-14 right-3 sm:right-6 top-1/2 border-b border-chai-200/50 border-dashed -translate-y-4"></div>
                    <div className="absolute left-10 sm:left-14 right-3 sm:right-6 bottom-10 border-b border-chai-200/50 border-dashed"></div>
                    <div className="flex-1 flex items-end justify-around pl-8 sm:pl-10 pb-6 gap-1 sm:gap-2 overflow-hidden">
                      {monthlyChartBars.map((bar, index) => (
                        <div key={`${bar.value}-${index}`} className={`w-2.5 sm:w-5 md:w-7 lg:w-10 rounded-t-lg hover:bg-chai-300 transition-colors relative group ${index % 3 === 0 ? 'bg-chai-200' : index % 3 === 1 ? 'bg-chai-300' : 'bg-chai-400'}`} style={{ height: bar.height }}>
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chai-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100">{formatCurrency(bar.value)}</div>
                        </div>
                      ))}
                    </div>
                    <div className="absolute bottom-1 left-10 sm:left-14 right-3 sm:right-6 flex justify-around text-[10px] sm:text-xs text-chai-500 font-medium">
                      <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4">Top Sources</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-chai-100 flex items-center justify-center">
                          <iconify-icon icon="lucide:link" className="text-chai-600"></iconify-icon>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-chai-900">Direct Link</span>
                            <span className="text-sm font-bold text-chai-900">45%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2">
                            <div className="bg-chai-400 h-2 rounded-full" style={{ width: '45%' }}></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                          <iconify-icon icon="lucide:twitter" className="text-blue-500"></iconify-icon>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-chai-900">Twitter/X</span>
                            <span className="text-sm font-bold text-chai-900">28%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2">
                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '28%' }}></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center">
                          <iconify-icon icon="lucide:instagram" className="text-pink-500"></iconify-icon>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-chai-900">Instagram</span>
                            <span className="text-sm font-bold text-chai-900">18%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2">
                            <div className="bg-pink-400 h-2 rounded-full" style={{ width: '18%' }}></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                          <iconify-icon icon="lucide:message-circle" className="text-green-500"></iconify-icon>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-chai-900">WhatsApp</span>
                            <span className="text-sm font-bold text-chai-900">9%</span>
                          </div>
                          <div className="w-full bg-chai-100 rounded-full h-2">
                            <div className="bg-green-400 h-2 rounded-full" style={{ width: '9%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4">Donation Distribution</h3>
                    <div className="flex items-center justify-center py-4">
                      <div className="relative w-40 h-40">
                        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#EBE3D5" strokeWidth="20"></circle>
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#D4A574" strokeWidth="20" strokeDasharray="65 35" strokeDashoffset="0"></circle>
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#B88355" strokeWidth="20" strokeDasharray="25 75" strokeDashoffset="-65"></circle>
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#8A5D38" strokeWidth="20" strokeDasharray="10 90" strokeDashoffset="-90"></circle>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span className="text-xs text-chai-500">Total</span>
                          <span className="text-lg font-bold text-chai-900">{formatCurrency(dashboardStats.totalEarnings)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-center gap-6 mt-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-chai-300"></div>
                        <span className="text-xs text-chai-600">1 Chai ({breakdownPercentages.oneChai}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-chai-500"></div>
                        <span className="text-xs text-chai-600">3 Chai ({breakdownPercentages.threeChai}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-chai-700"></div>
                        <span className="text-xs text-chai-600">5+ ({breakdownPercentages.fivePlusChai}%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div id="page-supporters" className="hidden page-transition">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-chai-900">All Supporters</h2>
                    <p className="text-sm text-chai-600 mt-1">{dashboardStats.totalSupporters} people have supported your work</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => showToast('Supporters list exported', 'success')}
                      className="flex items-center gap-2 px-4 py-2 bg-white text-chai-700 font-medium rounded-xl hover:bg-chai-50 transition-colors border border-chai-200 shadow-sm text-sm"
                    >
                      <iconify-icon icon="lucide:download"></iconify-icon><span>Export</span>
                    </button>
                    <button
                      onClick={() => showToast('Message sent to all supporters', 'success')}
                      className="flex items-center gap-2 px-4 py-2 bg-chai-800 text-white font-medium rounded-xl hover:bg-chai-900 transition-colors shadow-soft text-sm"
                    >
                      <iconify-icon icon="lucide:send"></iconify-icon><span>Thank All</span>
                    </button>
                  </div>
                </div>
                <div className="bg-white rounded-3xl shadow-soft border border-chai-200/50 overflow-hidden">
                  <div className="p-4 border-b border-chai-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 max-w-md w-full sm:w-auto">
                      <iconify-icon icon="lucide:search" className="absolute mt-3 ml-2 text-chai-400"></iconify-icon>
                      <input
                        type="text"
                        placeholder="Search supporters..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-chai-200 text-sm  text-chai-600 focus:outline-none focus:border-chai-400 bg-chai-50/50"
                      />
                    </div>
                    <select className="px-4 sm:px-8 py-2 rounded-xl border border-chai-200 text-sm text-chai-600 bg-chai-50/50 focus:outline-none focus:border-chai-400 w-full sm:w-auto">
                      <option>All Time</option>
                      <option>This Month</option>
                      <option>This Week</option>
                    </select>
                  </div>
                  <div className="divide-y divide-chai-100">
                    {supportersList.length > 0 ? supportersList.map((supporter, index) => (
                      <div key={`${supporter.name}-${index}`} className="p-4 flex items-center gap-4 hover:bg-chai-50/50 transition-colors">
                        <div className="w-12 h-12 rounded-full bg-chai-200 flex items-center justify-center shrink-0">
                          <span className="font-bold text-chai-700 text-lg">{getInitials(supporter.name)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-chai-900">{supporter.name || 'Anonymous'}</h4>
                          <p className="text-sm text-chai-500">{supporter.chaiCount || 1} donation{(supporter.chaiCount || 1) > 1 ? 's' : ''} · {formatCurrency(supporter.amount || 0)} total</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-chai-900">{formatCurrency(supporter.amount || 0)}</p>
                          <p className="text-xs text-chai-500">{supporter.date || 'Recently'}</p>
                        </div>
                      </div>
                    )) : (
                      <div className="p-4 text-sm text-chai-500">No supporters have been recorded yet.</div>
                    )}
                  </div>
                  <div className="p-4 border-t border-chai-100 flex items-center justify-between">
                    <p className="text-sm text-chai-500">Showing {Math.min(supportersList.length, 8)} of {dashboardStats.totalSupporters} supporters</p>
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-1.5 rounded-lg border border-chai-200 text-chai-600 hover:bg-chai-50 text-sm disabled:opacity-50" disabled>
                        Prev
                      </button>
                      <button className="px-3 py-1.5 rounded-lg border border-chai-200 text-chai-600 hover:bg-chai-50 text-sm">
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid mt-12 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                      <iconify-icon icon="lucide:twitter" className="text-blue-500 text-xl"></iconify-icon>
                    </div>
                    <div>
                      <h4 className="font-bold text-chai-900">Twitter/X</h4>
                      <p className="text-xs text-chai-500">Auto-share new donations</p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('Twitter/X integration coming soon', 'info')}
                    className="w-full py-2.5 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
                  >
                    Coming Soon
                  </button>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                      <iconify-icon icon="lucide:rss" className="text-orange-500 text-xl"></iconify-icon>
                    </div>
                    <div>
                      <h4 className="font-bold text-chai-900">Webhook</h4>
                      <p className="text-xs text-chai-500">Custom HTTP endpoints</p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('Webhook integration coming soon', 'info')}
                    className="w-full py-2.5 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
                  >
                    Coming Soon
                  </button>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                      <iconify-icon icon="lucide:shopping-bag" className="text-green-500 text-xl"></iconify-icon>
                    </div>
                    <div>
                      <h4 className="font-bold text-chai-900">Shopify</h4>
                      <p className="text-xs text-chai-500">Add tip jars to your store</p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('Shopify integration coming soon', 'info')}
                    className="w-full py-2.5 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
                  >
                    Coming Soon
                  </button>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
                      <iconify-icon icon="lucide:youtube" className="text-red-500 text-xl"></iconify-icon>
                    </div>
                    <div>
                      <h4 className="font-bold text-chai-900">YouTube</h4>
                      <p className="text-xs text-chai-500">Overlay on live streams</p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('YouTube integration coming soon', 'info')}
                    className="w-full py-2.5 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
                  >
                    Coming Soon
                  </button>
                </div>
              </div>
            </div>

            <div id="page-account-settings" className="hidden page-transition">
              <h2 className="text-2xl mt-12 font-bold text-chai-900 mb-2">Account Settings</h2>
              <p className="text-sm text-chai-600 mb-8">Manage your account details and security preferences.</p>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Personal Information */}
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4">Personal Information</h3>
                    <form id="profile-form" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Display Name</label>
                          <input
                            type="text"
                            id="profile-displayName"
                            name="displayName"
                            className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                            placeholder="Your display name"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Username</label>
                          <input
                            type="text"
                            id="profile-username"
                            name="username"
                            className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                            placeholder="username"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Page Slug</label>
                        <div className="flex items-center">
                          <span className="px-3 py-3 bg-chai-100 rounded-l-xl text-sm text-chai-600 border-2 border-r-0 border-chai-200">
                            bymeachai.com/
                          </span>
                          <input
                            type="text"
                            id="profile-pageSlug"
                            name="pageSlug"
                            className="flex-1 px-4 py-3 rounded-r-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                            placeholder="your-page"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Email</label>
                        <input
                          type="email"
                          id="profile-email"
                          name="email"
                          className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-100 text-sm text-chai-500 cursor-not-allowed"
                          disabled
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Bio</label>
                        <textarea
                          id="profile-bio"
                          name="bio"
                          rows="3"
                          className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all resize-none"
                          placeholder="Tell your supporters about yourself..."
                        ></textarea>
                      </div>
                    </form>
                  </div>

                  {/* Security */}
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4">Security</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-xl bg-chai-50/50 border border-chai-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-chai-100 flex items-center justify-center">
                            <iconify-icon icon="lucide:lock" className="text-chai-600"></iconify-icon>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-chai-900">Change Password</h4>
                            <p className="text-xs text-chai-500" id="password-last-updated">Last updated: Never</p>
                          </div>
                        </div>
                        <button
                          onClick={() => openChangePasswordModal()}
                          className="px-4 py-2 bg-white border-2 border-chai-200 text-chai-700 font-medium rounded-xl hover:border-chai-400 transition-colors text-sm"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Profile Photo */}
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4">Profile Photo</h3>
                    <div className="text-center">
                      <div className="w-24 h-24 rounded-full bg-chai-300 mx-auto mb-4 flex items-center justify-center border-4 border-white shadow-soft overflow-hidden">
                        <img
                          id="profile-avatar"
                          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=F5F1E8"
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        onClick={() => openProfilePhotoUpload()}
                        className="px-4 py-2 bg-chai-100 text-chai-800 font-medium rounded-xl hover:bg-chai-200 transition-colors text-sm"
                      >
                        Change Photo
                      </button>
                      <input
                        type="file"
                        id="profile-photo-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProfilePhotoUpload}
                      />
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-chai-200/50">
                    <h3 className="text-lg font-bold text-chai-900 mb-4 text-red-600">Danger Zone</h3>
                    <div className="space-y-3">
                      <button
                        onClick={() => openDeleteAccountModal()}
                        className="w-full py-2.5 border-2 border-red-200 text-red-600 font-medium rounded-xl hover:bg-red-50 transition-colors text-sm"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={saveProfileSettings}
                    className="w-full py-3 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft text-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>



            <div className="mt-6 text-center text-sm text-chai-400 pb-8">
              <p>© 2024 Buy Me A Chai. You&apos;re doing great!</p>
            </div>
          </div>
        </main>
      </div>

      {/* Change Password Modal */}
      <div id="change-password-modal" className="fixed inset-0 z-60 hidden">
        <div
          className="absolute inset-0 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => closeModal('change-password-modal')}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-md modal-enter p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-chai-900">Change Password</h3>
              <button
                onClick={() => closeModal('change-password-modal')}
                className="w-8 h-8 rounded-lg bg-chai-50 flex items-center justify-center hover:bg-chai-100 transition-colors"
              >
                <iconify-icon icon="lucide:x" className="text-chai-600"></iconify-icon>
              </button>
            </div>
            <form id="change-password-form" className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">
                  New Password
                </label>
                <input
                  type="password"
                  id="new-password"
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 outline-none"
                  placeholder="Minimum 6 characters"
                  required
                  minLength="6"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  id="confirm-password"
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 border-gray-300 focus:border-primary-container focus:ring-4 focus:ring-primary-container/10 outline-none"
                  placeholder="Confirm new password"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => closeModal('change-password-modal')}
                  className="flex-1 py-3 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft text-sm"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div id="share-modal" className="fixed inset-0 z-60 hidden">
        <div
          className="absolute inset-0 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => closeModal('share-modal')}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-md modal-enter p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-chai-900">Share Your Page</h3>
              <button
                onClick={() => closeModal('share-modal')}
                className="w-8 h-8 rounded-lg bg-chai-50 flex items-center justify-center hover:bg-chai-100 transition-colors"
              >
                <iconify-icon icon="lucide:x" className="text-chai-600"></iconify-icon>
              </button>
            </div>
            <div className="text-center mb-6">
              <div className="w-40 h-40 bg-white rounded-2xl border-2 border-chai-200 mx-auto mb-4 flex items-center justify-center p-4">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect x="10" y="10" width="80" height="80" rx="8" fill="none" stroke="#D4A574" strokeWidth="2" />
                  <path d="M20 30 h60 M20 45 h40 M20 60 h50 M20 75 h30" stroke="#EBE3D5" strokeWidth="3" strokeLinecap="round" />
                  <rect x="35" y="35" width="30" height="30" rx="4" fill="#D4A574" opacity="0.3" />
                </svg>
              </div>
              <p className="text-sm text-chai-500">Scan to visit your page</p>
            </div>
            <div className="space-y-3 mb-6">
              <button
                onClick={() => { copyToClipboard(`https://${pageLink}`); closeModal('share-modal'); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-chai-200 hover:border-chai-400 transition-all text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-chai-100 flex items-center justify-center">
                  <iconify-icon icon="lucide:link" className="text-chai-600"></iconify-icon>
                </div>
                <div>
                  <p className="text-sm font-semibold text-chai-900">Copy Link</p>
                  <p className="text-xs text-chai-500">{pageLink}</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="withdraw-modal" className="fixed inset-0 z-60 hidden">
        <div
          className="absolute inset-0 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => closeModal('withdraw-modal')}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-md modal-enter p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-chai-900">Withdraw Funds</h3>
              <button
                onClick={() => closeModal('withdraw-modal')}
                className="w-8 h-8 rounded-lg bg-chai-50 flex items-center justify-center hover:bg-chai-100 transition-colors"
              >
                <iconify-icon icon="lucide:x" className="text-chai-600"></iconify-icon>
              </button>
            </div>
            <div className="bg-chai-50/50 rounded-2xl p-4 mb-6 text-center border border-chai-100">
              <p className="text-sm text-chai-500 mb-1">Available Balance</p>
              <p className="text-3xl font-bold text-chai-900">{formatCurrency(dashboardStats.availableBalance)}</p>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">
                  Amount to Withdraw
                </label>
                <div className="relative">
                  <span className="absolute mt-3 ml-4 text-chai-500 font-medium">₹</span>
                  <input
                    type="number"
                    id="withdraw-amount"
                    defaultValue={dashboardStats.availableBalance}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 font-bold focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                    min="1"
                    max={dashboardStats.availableBalance}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">
                  Bank Account
                </label>
                <div className="p-3 rounded-xl border-2 border-chai-200 bg-chai-50 flex items-center gap-3">
                  <iconify-icon icon="lucide:landmark" className="text-chai-500 text-xl"></iconify-icon>
                  <div>
                    <p className="text-sm font-semibold text-chai-900">HDFC Bank</p>
                    <p className="text-xs text-chai-500">**** 4521</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  // Reset the amount to default when cancelled
                  const amountInput = document.getElementById('withdraw-amount');
                  if (amountInput) {
                    amountInput.value = '4250';
                  }
                  closeModal('withdraw-modal');
                }}
                className="flex-1 py-3 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 hover:border-chai-300 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleWithdraw}
                className="flex-1 py-3 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft hover:shadow-warm text-sm"
              >
                Withdraw ₹<span id="withdraw-amount-display">4,250</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="goal-modal" className="fixed inset-0 z-60 hidden">
        <div
          className="absolute inset-0 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => closeModal('goal-modal')}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-md modal-enter p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-chai-900">Set a Goal</h3>
              <button
                onClick={() => closeModal('goal-modal')}
                className="w-8 h-8 rounded-lg bg-chai-50 flex items-center justify-center hover:bg-chai-100 transition-colors"
              >
                <iconify-icon icon="lucide:x" className="text-chai-600"></iconify-icon>
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Goal Title</label>
                <input
                  id="goal-title"
                  type="text"
                  placeholder="e.g., New Drawing Tablet"
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Target Amount</label>
                <div className="flex items-center gap-3">
                  <span className="text-chai-700 text-lg font-semibold">₹</span>
                  <input
                    id="goal-amount"
                    type="number"
                    className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 outline-none"
                    placeholder="Enter amount..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Description</label>
                <textarea
                  id="goal-description"
                  rows="2"
                  placeholder="Tell your fans what you're saving for..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 outline-none resize-none"
                ></textarea>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => closeModal('goal-modal')}
                className="flex-1 py-3 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                onClick={createGoal}
                className="flex-1 py-3 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft text-sm"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="logout-modal" className="fixed inset-0 z-60 hidden">
        <div
          className="absolute inset-0 bg-chai-900/40 backdrop-blur-sm"
          onClick={() => closeModal('logout-modal')}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-sm modal-enter p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <iconify-icon icon="lucide:log-out" className="text-red-500 text-2xl"></iconify-icon>
            </div>
            <h3 className="text-xl font-bold text-chai-900 mb-2">Log Out?</h3>
            <p className="text-sm text-chai-600 mb-6">Are you sure you want to log out of your account?</p>
            <div className="flex gap-3">
              <button
                onClick={() => closeModal('logout-modal')}
                className="flex-1 py-3 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  closeModal('logout-modal');
                  await signOut({ callbackUrl: '/', redirect: true });
                }}
                className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-all shadow-soft text-sm"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="toast-container" className="fixed top-4 right-4 z-70 space-y-3"></div>
    </>
  );
};

export default dashboard;