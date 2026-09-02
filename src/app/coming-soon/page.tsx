'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Icon } from '@iconify-icon/react';

const pageLabels: Record<string, { title: string; description: string; icon: string }> = {
  integrations: {
    title: 'Integrations',
    description: 'Connect Buy Me A Chai with your favorite tools — YouTube, Twitch, Discord, and 50+ more platforms.',
    icon: 'lucide:plug',
  },
  api: {
    title: 'API',
    description: 'A powerful developer API to embed chai widgets, fetch supporter data, and automate your workflow.',
    icon: 'lucide:code-2',
  },
  blog: {
    title: 'Blog',
    description: 'Creator stories, tips, and behind-the-scenes insights from the Buy Me A Chai team.',
    icon: 'lucide:newspaper',
  },
  guides: {
    title: 'Creator Guides',
    description: 'Step-by-step guides to grow your supporter base and maximize your earnings.',
    icon: 'lucide:book-open',
  },
  help: {
    title: 'Help Center',
    description: 'Answers to all your questions — from setting up your page to withdrawing your earnings.',
    icon: 'lucide:life-buoy',
  },
  community: {
    title: 'Community',
    description: 'Join a warm community of 50,000+ creators sharing inspiration, advice, and mutual support.',
    icon: 'lucide:users',
  },
  about: {
    title: 'About Us',
    description: 'The story behind Buy Me A Chai — who we are, why we built it, and what drives us every day.',
    icon: 'lucide:heart-handshake',
  },
  careers: {
    title: 'Careers',
    description: 'Join our growing team and help build the warmest creator support platform on the internet.',
    icon: 'lucide:briefcase',
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How we collect, use, and protect your personal data. Your privacy is a top priority.',
    icon: 'lucide:shield',
  },
  terms: {
    title: 'Terms of Service',
    description: 'The rules and agreements that govern the use of Buy Me A Chai. Fair and transparent.',
    icon: 'lucide:file-text',
  },
  demo: {
    title: 'Watch the Demo',
    description: "A full video walkthrough of Buy Me A Chai — from setting up your page to your first chai.",
    icon: 'lucide:play-circle',
  },
  create: {
    title: 'Create Your Page',
    description: 'Your free creator page is almost ready. Full customization tools are launching soon.',
    icon: 'lucide:sparkles',
  },
};

function ComingSoonContent() {
  const searchParams = useSearchParams();
  const page = searchParams.get('page') ?? '';
  const info = pageLabels[page] ?? {
    title: 'Coming Soon',
    description: "We're brewing something special. This page is on its way — check back soon!",
    icon: 'lucide:coffee',
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'Poppins', sans-serif;
          background: #F5F1E8;
          min-height: 100vh;
        }

        .cs-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #FDFBF7 0%, #F5F1E8 40%, #EBE3D5 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          position: relative;
          overflow: hidden;
        }

        /* Decorative blobs */
        .blob-1 {
          position: absolute;
          top: -120px;
          right: -120px;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, #D4A57440 0%, transparent 70%);
          pointer-events: none;
        }
        .blob-2 {
          position: absolute;
          bottom: -100px;
          left: -100px;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, #C8956A30 0%, transparent 70%);
          pointer-events: none;
        }
        .blob-3 {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 900px;
          height: 900px;
          border-radius: 50%;
          background: radial-gradient(circle, #D4A57410 0%, transparent 60%);
          pointer-events: none;
        }

        /* Floating particles */
        @keyframes float-up {
          0% { transform: translateY(0) scale(1); opacity: 0.6; }
          100% { transform: translateY(-80vh) scale(0.5); opacity: 0; }
        }
        .particle {
          position: absolute;
          bottom: 0;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #D4A574;
          animation: float-up linear infinite;
          pointer-events: none;
        }
        .p1 { left: 10%; animation-duration: 8s; animation-delay: 0s; opacity: 0.4; width: 6px; height: 6px; }
        .p2 { left: 25%; animation-duration: 10s; animation-delay: 2s; opacity: 0.3; width: 10px; height: 10px; background: #C8956A; }
        .p3 { left: 45%; animation-duration: 7s; animation-delay: 1s; opacity: 0.5; width: 5px; height: 5px; }
        .p4 { left: 65%; animation-duration: 11s; animation-delay: 3s; opacity: 0.3; width: 8px; height: 8px; background: #B88355; }
        .p5 { left: 80%; animation-duration: 9s; animation-delay: 0.5s; opacity: 0.4; width: 7px; height: 7px; }
        .p6 { left: 90%; animation-duration: 12s; animation-delay: 4s; opacity: 0.2; width: 12px; height: 12px; background: #C8956A; }

        /* Steam animation */
        @keyframes steam {
          0% { transform: translateY(0) scaleX(1); opacity: 0.6; }
          50% { transform: translateY(-18px) scaleX(1.2); opacity: 0.3; }
          100% { transform: translateY(-36px) scaleX(1.5); opacity: 0; }
        }
        .steam { animation: steam 3s ease-in-out infinite; }
        .steam-d1 { animation-delay: 0.5s; }
        .steam-d2 { animation-delay: 1s; }

        /* Pulse glow */
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,165,116,0.15); }
          50% { box-shadow: 0 0 0 20px rgba(212,165,116,0); }
        }
        .icon-ring {
          animation: pulse-glow 3s ease-in-out infinite;
        }

        /* Card float */
        @keyframes card-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .card-float { animation: card-float 6s ease-in-out infinite; }

        /* Badge shimmer */
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .cs-card {
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(212,165,116,0.2);
          border-radius: 2rem;
          padding: 56px 48px;
          max-width: 600px;
          width: 100%;
          text-align: center;
          position: relative;
          z-index: 10;
          box-shadow: 0 8px 40px rgba(45,37,32,0.10), 0 2px 8px rgba(212,165,116,0.08);
        }

        .cs-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          background: rgba(212,165,116,0.12);
          border: 1px solid rgba(212,165,116,0.25);
          border-radius: 9999px;
          font-size: 13px;
          font-weight: 600;
          color: #A06F45;
          margin-bottom: 24px;
          letter-spacing: 0.02em;
        }

        .cs-icon-wrap {
          width: 88px;
          height: 88px;
          border-radius: 1.5rem;
          background: linear-gradient(135deg, #F5F1E8, #EBE3D5);
          border: 2px solid rgba(212,165,116,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 28px;
        }

        .cs-title {
          font-size: 40px;
          font-weight: 800;
          color: #2D2520;
          line-height: 1.1;
          letter-spacing: -0.02em;
          margin-bottom: 16px;
        }

        .cs-title span { color: #C8956A; }

        .cs-desc {
          font-size: 16px;
          color: #A06F45;
          line-height: 1.7;
          margin-bottom: 36px;
          max-width: 440px;
          margin-left: auto;
          margin-right: auto;
        }

        /* Email form */
        .cs-form {
          display: flex;
          gap: 10px;
          max-width: 420px;
          margin: 0 auto 32px;
        }
        .cs-input {
          flex: 1;
          padding: 14px 18px;
          border: 2px solid #EBE3D5;
          border-radius: 1rem;
          font-family: 'Poppins', sans-serif;
          font-size: 14px;
          color: #2D2520;
          background: white;
          outline: none;
          transition: border-color 0.2s;
        }
        .cs-input::placeholder { color: #B88355; }
        .cs-input:focus { border-color: #D4A574; }
        .cs-btn {
          padding: 14px 22px;
          background: #2D2520;
          color: white;
          border: none;
          border-radius: 1rem;
          font-family: 'Poppins', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s, transform 0.1s;
        }
        .cs-btn:hover { background: #1E1916; transform: translateY(-1px); }
        .cs-btn:active { transform: translateY(0); }

        .cs-note {
          font-size: 12px;
          color: #B88355;
          margin-bottom: 36px;
        }

        .cs-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
          color: #C8A47A;
          font-size: 13px;
        }
        .cs-divider::before,
        .cs-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #EBE3D5;
        }

        .cs-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border: 2px solid #EBE3D5;
          border-radius: 1rem;
          font-size: 14px;
          font-weight: 600;
          color: #8A5D38;
          text-decoration: none;
          transition: all 0.2s;
          background: white;
        }
        .cs-back:hover {
          border-color: #D4A574;
          background: #FDFBF7;
          color: #2D2520;
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(212,165,116,0.15);
        }

        /* Chai cup SVG */
        .chai-cup {
          position: absolute;
          bottom: 40px;
          right: 60px;
          opacity: 0.08;
          pointer-events: none;
        }

        @media (max-width: 640px) {
          .cs-card { padding: 40px 24px; }
          .cs-title { font-size: 30px; }
          .cs-form { flex-direction: column; }
          .chai-cup { display: none; }
        }
      `}</style>

      <div className="cs-page">
        {/* Background decorations */}
        <div className="blob-1" />
        <div className="blob-2" />
        <div className="blob-3" />

        {/* Floating particles */}
        <div className="particle p1" />
        <div className="particle p2" />
        <div className="particle p3" />
        <div className="particle p4" />
        <div className="particle p5" />
        <div className="particle p6" />

        {/* Decorative large chai cup */}
        <div className="chai-cup">
          <svg viewBox="0 0 300 380" width="300" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="150" cy="320" rx="110" ry="24" fill="#2D2520" />
            <path d="M80 110 L92 295 Q92 310 110 310 L190 310 Q208 310 208 295 L220 110 Z" fill="#2D2520" />
            <path d="M85 160 L93 292 Q93 305 110 305 L190 305 Q207 305 207 292 L215 160 Q150 168 85 160 Z" fill="#C8956A" opacity="0.6" />
            <ellipse cx="150" cy="110" rx="70" ry="14" fill="none" stroke="#2D2520" strokeWidth="3" />
            <path d="M215 135 Q255 135 255 175 Q255 215 215 215" fill="none" stroke="#2D2520" strokeWidth="4" strokeLinecap="round" />
            <path className="steam" d="M120 85 Q130 55 110 30" fill="none" stroke="#2D2520" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
            <path className="steam steam-d1" d="M150 75 Q160 45 140 20" fill="none" stroke="#2D2520" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
            <path className="steam steam-d2" d="M180 85 Q190 55 170 30" fill="none" stroke="#2D2520" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          </svg>
        </div>

        {/* Main card */}
        <div className="cs-card card-float">
          {/* Badge */}
          <div className="cs-badge">
            <Icon icon="lucide:clock" style={{ fontSize: '14px' }} />
            <span>Coming Soon</span>
          </div>

          {/* Icon */}
          <div className="cs-icon-wrap icon-ring">
            <Icon icon={info.icon} style={{ fontSize: '40px', color: '#C8956A' }} />
          </div>

          {/* Title */}
          <h1 className="cs-title">
            {info.title} is{' '}
            <span>brewing</span>
            <br />
            right now ☕
          </h1>

          {/* Description */}
          <p className="cs-desc">{info.description}</p>

          {/* Email notify form */}
          <form
            className="cs-form"
            onSubmit={(e) => {
              e.preventDefault();
              const input = (e.target as HTMLFormElement).querySelector('input') as HTMLInputElement;
              if (input.value) {
                input.value = '';
                input.placeholder = '✓ You\'re on the list!';
              }
            }}
          >
            <input
              type="email"
              className="cs-input"
              placeholder="your@email.com"
              required
            />
            <button type="submit" className="cs-btn">
              Notify Me
            </button>
          </form>

          <p className="cs-note">🔒 No spam, ever. Just a one-time heads-up when it's live.</p>

          {/* Divider */}
          <div className="cs-divider">or</div>

          {/* Back to home */}
          <Link href="/" className="cs-back">
            <Icon icon="lucide:arrow-left" style={{ fontSize: '16px' }} />
            Back to Home
          </Link>
        </div>
      </div>
    </>
  );
}

export default function ComingSoonPage() {
  return (
    <Suspense>
      <ComingSoonContent />
    </Suspense>
  );
}
