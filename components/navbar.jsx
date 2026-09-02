'use client';
import Link from 'next/link';
import React, { useState } from 'react';
import Script from 'next/script';
import { Icon } from '@iconify-icon/react';


const navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);
  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Buy Me A Chai — Support Your Favorite Creators</title>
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
            }
            .steam {
              animation: rise 3s ease-in-out infinite;
            }
            .steam-delay-1 {
              animation-delay: 0.5s;
            }
            .steam-delay-2 {
              animation-delay: 1s;
            }
            @keyframes rise {
              0% {
                transform: translateY(0) scaleX(1);
                opacity: 0.6;
              }
              50% {
                transform: translateY(-20px) scaleX(1.2);
                opacity: 0.3;
              }
              100% {
                transform: translateY(-40px) scaleX(1.5);
                opacity: 0;
              }
            }
            .floating {
              animation: float 6s ease-in-out infinite;
            }
            @keyframes float {
              0%, 100% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-20px);
              }
            }
            .grain-overlay {
              background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
              opacity: 0.03;
              pointer-events: none;
            }
          `}
      </style>

      {/* Navigation */}
      <nav
        className="fixed top-0 left-0 right-0 z-40 transition-all duration-300 bg-chai-50/95 backdrop-blur-md border-b border-chai-200/50"
        id="navbar"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between h-15">

            {/* Logo */}
            <Link href="#" id="nav-logo" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-chai-300 flex items-center justify-center shadow-warm group-hover:scale-105 transition-transform">
                <iconify-icon icon="lucide:coffee" className="text-white text-xl"></iconify-icon>
              </div>
              <span className="font-bold text-xl text-chai-800 tracking-tight">
                Buy Me A Chai
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-8">
              <Link
                href="#how-it-works"
                id="nav-how-it-works"
                className="text-sm font-medium text-chai-700 hover:text-chai-500 transition-colors"
              >
                How It Works
              </Link>
              <Link
                href="#preview"
                id="nav-preview"
                className="text-sm font-medium text-chai-700 hover:text-chai-500 transition-colors"
              >
                Preview
              </Link>
              <Link
                href="#features"
                id="nav-features"
                className="text-sm font-medium text-chai-700 hover:text-chai-500 transition-colors"
              >
                Features
              </Link>
              <Link
                href="/authentication"
                id="nav-login"
                className="px-6 py-2.5 bg-chai-800 text-white text-sm font-semibold rounded-full hover:bg-chai-900 transition-all shadow-soft hover:shadow-soft-lg hover:-translate-y-0.5"
              >
                Log In
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              id="nav-mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="md:hidden p-2 rounded-lg hover:bg-chai-200/50 transition-colors"
            >
              {mobileOpen ? (
                <iconify-icon icon="lucide:x" className="text-2xl text-chai-800"></iconify-icon>
              ) : (
                <iconify-icon icon="lucide:menu" className="text-2xl text-chai-800"></iconify-icon>
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            className={`md:hidden overflow-hidden transition-all duration-300 ${
              mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="flex flex-col gap-1 pb-4">
              <Link
                href="#how-it-works"
                onClick={closeMenu}
                className="px-3 py-3 rounded-xl text-chai-700 hover:bg-chai-200/40 text-sm font-medium"
              >
                How It Works
              </Link>
              <Link
                href="#preview"
                onClick={closeMenu}
                className="px-3 py-3 rounded-xl text-chai-700 hover:bg-chai-200/40 text-sm font-medium"
              >
                Preview
              </Link>
              <Link
                href="#features"
                onClick={closeMenu}
                className="px-3 py-3 rounded-xl text-chai-700 hover:bg-chai-200/40 text-sm font-medium"
              >
                Features
              </Link>
              <Link
                href="/authentication"
                onClick={closeMenu}
                className="mt-1 px-6 py-3 bg-chai-800 text-white text-sm font-semibold rounded-full hover:bg-chai-900 transition-all text-center"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default navbar;