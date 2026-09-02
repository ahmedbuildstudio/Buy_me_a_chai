import Link from 'next/link';
import React from 'react';
import Script from 'next/script';
import { Icon } from '@iconify-icon/react';
import Navbar from './navbar';
import Footer from './footer';

const BuyMeAChaiLanding = () => {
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



            {/* Body content preserved exactly as in the original HTML */}
            <div className="min-h-screen bg-chai-100 text-chai-800 relative overflow-x-hidden">
                {/* Grain Texture Overlay */}
                <div className="grain-overlay fixed inset-0 z-50"></div>

                <Navbar />

                {/* Hero Section */}
                <section className="relative pb-14 lg:pb-16 overflow-hidden">
                    {/* Background Gradient Blob */}
                    <div className="absolute top-0 right-0 w-200 h-200 rounded-full bg-chai-300/20 blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-150 h-150 rounded-full bg-chai-400/10 blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative">
                        <div className="grid lg:grid-cols-2 gap-12 lg:gap-12 items-center">
                            {/* Left Content */}
                            <div className="max-w-xl mb-16 pt-15 lg:pt-5">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-chai-300/15 rounded-full border border-chai-300/30 mb-6">
                                    <iconify-icon icon="lucide:sparkles" className="text-chai-500 text-sm"></iconify-icon>
                                    <span className="text-sm font-medium text-chai-600">
                                        Trusted by 50,000+ creators worldwide
                                    </span>
                                </div>

                                <h1 className="text-4xl sm:text-6xl lg:text-6xl font-extrabold text-chai-900 leading-[1.1] tracking-tight mb-5 break-words">
                                    Support your favorite creators,{' '}
                                    <span className="text-chai-400">one cup</span> at a time.
                                </h1>

                                <p className="text-lg text-chai-700 mb-8 leading-relaxed max-w-lg">
                                    The warmest way to fund creativity. Let your fans buy you a chai as a token of
                                    appreciation for your amazing work.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Link
                                        href="/authentication"
                                        id="hero-cta-primary"
                                        className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-chai-800 text-white font-semibold rounded-2xl hover:bg-chai-900 transition-all shadow-soft-lg hover:shadow-warm hover:-translate-y-1 text-base"
                                    >
                                        <span>Start Your Page</span>
                                        <iconify-icon icon="lucide:arrow-right" className="text-lg"></iconify-icon>
                                    </Link>

                                    <Link
                                        href="#preview"
                                        id="hero-cta-secondary"
                                        className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-chai-800 font-semibold rounded-2xl border-2 border-chai-200 hover:border-chai-300 hover:bg-chai-50 transition-all text-base"
                                    >
                                        <iconify-icon
                                            icon="lucide:play-circle"
                                            className="text-lg text-chai-400"
                                        ></iconify-icon>
                                        <span>See How It Works</span>
                                    </Link>
                                </div>

                                {/* Social Proof */}
                                <div className="mt-8 flex flex-wrap items-center gap-4">
                                    <div className="flex -space-x-3">
                                        <div className="w-10 h-10 rounded-full bg-chai-300 border-2 border-chai-100 flex items-center justify-center">
                                            <span className="text-xs font-bold text-white">A</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-chai-400 border-2 border-chai-100 flex items-center justify-center">
                                            <span className="text-xs font-bold text-white">S</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-chai-500 border-2 border-chai-100 flex items-center justify-center">
                                            <span className="text-xs font-bold text-white">M</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-chai-600 border-2 border-chai-100 flex items-center justify-center">
                                            <span className="text-xs font-bold text-white">K</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-white border-2 border-chai-200 flex items-center justify-center">
                                            <span className="text-xs font-bold text-chai-600">+5k</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-chai-600">
                                        <span className="font-semibold text-chai-800">5,000+</span> creators joined
                                        this month
                                    </p>
                                </div>
                            </div>

                            {/* Right Content - Chai Illustration */}
                            <div className="relative pt-20 lg:pt-28 flex items-center justify-center floating">
                                <div className="relative w-full max-w-lg">
                                    {/* Decorative Circle */}
                                    <div className="absolute inset-0 rounded-full bg-chai-300/20 scale-110 blur-2xl"></div>

                                    {/* Chai Glass SVG */}
                                    <svg
                                        viewBox="0 0 400 500"
                                        className="w-full h-auto drop-shadow-2xl"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        {/* Saucer */}
                                        <ellipse cx="200" cy="420" rx="140" ry="30" fill="#D4A574" opacity="0.3" />
                                        <ellipse cx="200" cy="415" rx="120" ry="25" fill="#C8956A" opacity="0.4" />

                                        {/* Glass Shadow */}
                                        <ellipse cx="200" cy="400" rx="80" ry="20" fill="#2D2520" opacity="0.15" />

                                        {/* Glass Body */}
                                        <path
                                            d="M120 150 L130 380 Q130 400 150 400 L250 400 Q270 400 270 380 L280 150 Z"
                                            fill="#F5F1E8"
                                            fillOpacity="0.6"
                                            stroke="#D4A574"
                                            strokeWidth="2"
                                        />

                                        {/* Chai Liquid */}
                                        <path
                                            d="M125 200 L132 375 Q132 390 150 390 L250 390 Q268 390 268 375 L275 200 Q200 210 125 200 Z"
                                            fill="#C8956A"
                                        />
                                        <path
                                            d="M125 200 L132 375 Q132 390 150 390 L250 390 Q268 390 268 375 L275 200 Q200 210 125 200 Z"
                                            fill="#D4A574"
                                            opacity="0.6"
                                        />

                                        {/* Liquid Top Surface */}
                                        <ellipse cx="200" cy="200" rx="75" ry="12" fill="#D4A574" opacity="0.8" />
                                        <ellipse cx="200" cy="200" rx="70" ry="10" fill="#E8C9A0" opacity="0.5" />

                                        {/* Glass Rim */}
                                        <ellipse
                                            cx="200"
                                            cy="150"
                                            rx="80"
                                            ry="15"
                                            fill="none"
                                            stroke="#D4A574"
                                            strokeWidth="3"
                                        />
                                        <ellipse cx="200" cy="150" rx="80" ry="15" fill="#F5F1E8" opacity="0.3" />

                                        {/* Glass Handle */}
                                        <path
                                            d="M275 180 Q320 180 320 230 Q320 280 275 280"
                                            fill="none"
                                            stroke="#D4A574"
                                            strokeWidth="4"
                                            strokeLinecap="round"
                                        />

                                        {/* Steam Lines */}
                                        <path
                                            className="steam"
                                            d="M160 120 Q170 80 150 50"
                                            fill="none"
                                            stroke="#D4A574"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            opacity="0.5"
                                        />
                                        <path
                                            className="steam steam-delay-1"
                                            d="M200 110 Q210 70 190 30"
                                            fill="none"
                                            stroke="#C8956A"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            opacity="0.4"
                                        />
                                        <path
                                            className="steam steam-delay-2"
                                            d="M240 120 Q250 80 230 50"
                                            fill="none"
                                            stroke="#D4A574"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            opacity="0.5"
                                        />

                                        {/* Decorative Bubbles */}
                                        <circle cx="170" cy="250" r="4" fill="#E8C9A0" opacity="0.6" />
                                        <circle cx="220" cy="280" r="3" fill="#E8C9A0" opacity="0.5" />
                                        <circle cx="190" cy="320" r="5" fill="#E8C9A0" opacity="0.4" />
                                        <circle cx="240" cy="240" r="3" fill="#E8C9A0" opacity="0.6" />

                                        {/* Spices on top */}
                                        <circle cx="185" cy="195" r="2" fill="#8A5D38" opacity="0.7" />
                                        <circle cx="210" cy="198" r="1.5" fill="#8A5D38" opacity="0.6" />
                                        <circle cx="195" cy="192" r="2" fill="#A06F45" opacity="0.5" />
                                    </svg>

                                    {/* Floating Cards Around Illustration */}
                                    <div
                                        className="absolute -top-4 -right-4 bg-white rounded-2xl p-4 shadow-soft-lg border border-chai-200/50 animate-bounce"
                                        style={{ animationDuration: '3s' }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                                <iconify-icon icon="lucide:check" className="text-green-600 text-lg"></iconify-icon>
                                            </div>
                                            <div>
                                                <p className="text-xs text-chai-600 font-medium">Donation received</p>
                                                <p className="text-sm font-bold text-chai-800">₹500</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div
                                        className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-4 shadow-soft-lg border border-chai-200/50 animate-bounce"
                                        style={{ animationDuration: '4s', animationDelay: '1s' }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-chai-100 flex items-center justify-center">
                                                <iconify-icon icon="lucide:heart" className="text-chai-500 text-lg"></iconify-icon>
                                            </div>
                                            <div>
                                                <p className="text-xs text-chai-600 font-medium">New supporter</p>
                                                <p className="text-sm font-bold text-chai-800">Sarah M.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How It Works Section */}
                <section id="how-it-works" className="py-10 lg:py-14 relative">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
                        {/* Section Header */}
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <span className="inline-block px-4 py-1.5 bg-chai-300/15 rounded-full text-sm font-semibold text-chai-600 mb-4 border border-chai-300/25">
                                How It Works
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-chai-900 tracking-tight mb-4">
                                Three simple steps to start receiving support
                            </h2>
                            <p className="text-lg text-chai-600">
                                Getting started is easier than brewing your morning chai. Set up in minutes, share
                                your link, and start receiving support.
                            </p>
                        </div>

                        {/* Steps Grid */}
                        <div className="grid md:grid-cols-3 gap-8 lg:gap-6">
                            {/* Step 1 */}
                            <div className="group relative">
                                <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-2 h-full">
                                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mb-6 group-hover:bg-chai-300 transition-colors duration-300">
                                        <iconify-icon
                                            icon="lucide:user-plus"
                                            className="text-2xl text-chai-600 group-hover:text-white transition-colors"
                                        ></iconify-icon>
                                    </div>
                                    <div className="absolute top-8 bg-chai-300 right-8 w-10 h-10 rounded-full flex items-center justify-center border border-chai-200">
                                        <span className="text-sm font-bold text-white">1</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-chai-900 mb-3">Create Your Page</h3>
                                    <p className="text-chai-600 leading-relaxed">
                                        Sign up in seconds, customize your profile with your unique style, and add a
                                        warm bio that tells your story.
                                    </p>
                                    <div className="mt-6 pt-6 border-t border-chai-100">
                                        <div className="flex items-center gap-2 text-sm text-chai-500">
                                            <iconify-icon icon="lucide:clock" className="text-chai-400"></iconify-icon>
                                            <span>Takes under 2 minutes</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div className="group relative">
                                <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-2 h-full">
                                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mb-6 group-hover:bg-chai-300 transition-colors duration-300">
                                        <iconify-icon
                                            icon="lucide:share-2"
                                            className="text-2xl text-chai-600 group-hover:text-white transition-colors"
                                        ></iconify-icon>
                                    </div>
                                    <div className="absolute top-8 right-8 w-10 h-10 rounded-full bg-chai-300 flex items-center justify-center border border-chai-200">
                                        <span className="text-sm font-bold text-white">2</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-chai-900 mb-3">Share Your Link</h3>
                                    <p className="text-chai-600 leading-relaxed">
                                        Post your unique Buy Me A Chai link on social media, in your bio, or anywhere
                                        your community hangs out.
                                    </p>
                                    <div className="mt-6 pt-6 border-t border-chai-100">
                                        <div className="flex items-center gap-2 text-sm text-chai-500">
                                            <iconify-icon icon="lucide:link" className="text-chai-400"></iconify-icon>
                                            <span>bymeachai.com/yourname</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div className="group relative">
                                <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-2 h-full">
                                    <div className="w-16 h-16 rounded-2xl bg-chai-100 flex items-center justify-center mb-6 group-hover:bg-chai-300 transition-colors duration-300">
                                        <iconify-icon
                                            icon="lucide:coins"
                                            className="text-2xl text-chai-600 group-hover:text-white transition-colors"
                                        ></iconify-icon>
                                    </div>
                                    <div className="absolute top-8 right-8 w-10 h-10 rounded-full bg-chai-300 flex items-center justify-center border border-chai-200">
                                        <span className="text-sm font-bold text-white">3</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-chai-900 mb-3">Receive Support</h3>
                                    <p className="text-chai-600 leading-relaxed">
                                        Fans buy you chai with their messages of appreciation. Withdraw earnings
                                        instantly to your bank account.
                                    </p>
                                    <div className="mt-6 pt-6 border-t border-chai-100">
                                        <div className="flex items-center gap-2 text-sm text-chai-500">
                                            <iconify-icon icon="lucide:wallet" className="text-chai-400"></iconify-icon>
                                            <span>Instant withdrawals</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Live Preview Section */}
                <section id="preview" className="py-12 lg:py-16 relative overflow-hidden">
                    {/* Background */}
                    <div className="absolute inset-0 bg-chai-800/5"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-250 h-250 rounded-full bg-chai-300/10 blur-3xl pointer-events-none"></div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative">
                        <div className="grid lg:grid-cols-2 gap-12 lg:gap-10 items-center">
                            {/* Left: Preview Mockup */}
                            <div className="order-2 lg:order-1">
                                <div className="relative mx-auto max-w-md">
                                    {/* Browser Chrome */}
                                    <div className="bg-white rounded-3xl shadow-soft-lg overflow-hidden border border-chai-200/50">
                                        {/* Browser Header */}
                                        <div className="bg-chai-100 px-4 py-3 flex items-center gap-2">
                                            <div className="flex gap-1.5">
                                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                            </div>
                                            <div className="flex-1 mx-4">
                                                <div className="bg-white rounded-lg py-1.5 px-3 text-xs text-chai-500 text-center border border-chai-200/50">
                                                    bymeachai.com/sarahcreates
                                                </div>
                                            </div>
                                        </div>

                                        {/* Page Content */}
                                        <div className="p-6 bg-chai-50">
                                            {/* Profile Header */}
                                            <div className="text-center mb-6">
                                                <div className="w-20 h-20 rounded-full bg-chai-300 mx-auto mb-3 flex items-center justify-center border-4 border-white shadow-soft">
                                                    <span className="text-2xl font-bold text-white">S</span>
                                                </div>
                                                <h4 className="font-bold text-lg text-chai-900">Sarah Creates</h4>
                                                <p className="text-sm text-chai-600 mt-1">Digital artist & illustrator ☕</p>
                                            </div>

                                            {/* Support Message */}
                                            <p className="text-sm text-chai-700 text-center mb-6 leading-relaxed">
                                                If you enjoy my artwork, consider buying me a chai! It keeps me creative and
                                                caffeinated.
                                            </p>

                                            {/* Quick Amount Buttons */}
                                            <div className="grid grid-cols-3 gap-3 mb-4">
                                                <button className="py-3 rounded-xl bg-white border-2 border-chai-200 hover:border-chai-400 transition-colors text-center">
                                                    <p className="text-xs text-chai-500">1 Chai</p>
                                                    <p className="font-bold text-chai-800">₹50</p>
                                                </button>
                                                <button className="py-3 rounded-xl bg-chai-300 border-2 border-chai-400 transition-colors text-center shadow-warm">
                                                    <p className="text-xs text-chai-700">3 Chai</p>
                                                    <p className="font-bold text-chai-900">₹150</p>
                                                </button>
                                                <button className="py-3 rounded-xl bg-white border-2 border-chai-200 hover:border-chai-400 transition-colors text-center">
                                                    <p className="text-xs text-chai-500">5 Chai</p>
                                                    <p className="font-bold text-chai-800">₹250</p>
                                                </button>
                                            </div>

                                            {/* Custom Amount */}
                                            <div className="mb-4">
                                                <div className="bg-white rounded-xl border-2 border-chai-200 p-3 flex items-center gap-2">
                                                    <span className="text-chai-500 font-medium">₹</span>
                                                    <input
                                                        type="text"
                                                        value="150"
                                                        className="flex-1 bg-transparent outline-none text-chai-800 font-semibold"
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            {/* Name Input */}
                                            <div className="mb-3">
                                                <div className="bg-white rounded-xl border-2 border-chai-200 p-3">
                                                    <p className="text-xs text-chai-500 mb-1">Your name</p>
                                                    <p className="text-sm text-chai-800">Anonymous Supporter</p>
                                                </div>
                                            </div>

                                            {/* Message Input */}
                                            <div className="mb-4">
                                                <div className="bg-white rounded-xl border-2 border-chai-200 p-3">
                                                    <p className="text-xs text-chai-500 mb-1">Say something nice</p>
                                                    <p className="text-sm text-chai-800">
                                                        Love your recent illustrations! Keep creating 🎨
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Support Button */}
                                            <button className="w-full py-3.5 bg-chai-800 text-white rounded-xl font-semibold text-sm hover:bg-chai-900 transition-colors shadow-soft">
                                                Support Sarah ☕
                                            </button>

                                            {/* Recent Supporters */}
                                            <div className="mt-6 pt-4 border-t border-chai-200/50">
                                                <p className="text-xs font-semibold text-chai-500 uppercase tracking-wider mb-3">
                                                    Recent Supporters
                                                </p>
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                            <span className="text-xs font-bold text-blue-600">R</span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-chai-800 truncate">Rahul M.</p>
                                                            <p className="text-xs text-chai-500 truncate">
                                                                "Amazing work!"
                                                            </p>
                                                        </div>
                                                        <span className="text-sm font-semibold text-chai-700">₹150</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                                                            <span className="text-xs font-bold text-purple-600">P</span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-chai-800 truncate">Priya K.</p>
                                                            <p className="text-xs text-chai-500 truncate">
                                                                "Bought 3 chai ☕☕☕"
                                                            </p>
                                                        </div>
                                                        <span className="text-sm font-semibold text-chai-700">₹250</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                                            <span className="text-xs font-bold text-green-600">A</span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-chai-800 truncate">Amit S.</p>
                                                            <p className="text-xs text-chai-500 truncate">"Keep it up!"</p>
                                                        </div>
                                                        <span className="text-sm font-semibold text-chai-700">₹50</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Security Badge */}
                                            <div className="mt-4 flex items-center justify-center gap-2">
                                                <iconify-icon icon="lucide:shield-check" className="text-chai-400 text-sm"></iconify-icon>
                                                <span className="text-xs text-chai-500">Secure payments via Stripe</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Decorative Elements */}
                                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-chai-300/30 rounded-full blur-2xl"></div>
                                    <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-chai-400/20 rounded-full blur-2xl"></div>
                                </div>
                            </div>

                            {/* Right: Content */}
                            <div className="order-1 lg:order-2">
                                <span className="inline-block px-4 py-1.5 bg-chai-300/15 rounded-full text-sm font-semibold text-chai-600 mb-4 border border-chai-300/25">
                                    Live Preview
                                </span>
                                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-chai-900 tracking-tight mb-5 leading-tight">
                                    Your donation page, <span className="text-chai-400">beautifully simple</span>
                                </h2>
                                <p className="text-lg text-chai-600 mb-6 leading-relaxed">
                                    Every creator gets a gorgeous, mobile-optimized page that makes supporting feel
                                    warm and personal. No complex setup, no distracting clutter—just pure appreciation.
                                </p>

                                <div className="space-y-3">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center shrink-0">
                                            <Icon icon="lucide:smartphone" className="text-xl text-chai-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-chai-900 mb-1">Mobile-First Design</h4>
                                            <p className="text-sm text-chai-600">
                                                Your fans share links on social media. Our pages are optimized for mobile,
                                                so donations happen in seconds.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center shrink-0">
                                            <Icon icon="lucide:sliders" className="text-xl text-chai-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-chai-900 mb-1">Fully Customizable</h4>
                                            <p className="text-sm text-chai-600">
                                                Choose your colors, add your bio, set your goals. Make it feel like your own
                                                cozy corner of the internet.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center shrink-0">
                                            <Icon icon="lucide:zap" className="text-xl text-chai-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-chai-900 mb-1">Instant Notifications</h4>
                                            <p className="text-sm text-chai-600">
                                                Get real-time alerts when someone supports you. Every chai comes with a warm
                                                message from your fans.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href="/coming-soon?page=create"
                                    id="preview-cta"
                                    className="inline-flex items-center gap-2 mt-8 text-chai-700 font-semibold hover:text-chai-500 transition-colors group"
                                >
                                    <span>Create your page for free</span>
                                    <Icon
                                        icon="lucide:arrow-right"
                                        className="text-lg group-hover:translate-x-1 transition-transform"
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Grid Section */}
                <section id="features" className="py-12 lg:py-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <span className="inline-block px-4 py-1.5 bg-chai-300/15 rounded-full text-sm font-semibold text-chai-600 mb-4 border border-chai-300/25">
                                Features
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-chai-900 tracking-tight mb-4">
                                Everything you need to thrive
                            </h2>
                            <p className="text-lg text-chai-600">
                                From analytics to instant payouts, we've built the tools creators actually need.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                            {/* Feature 1 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon icon="lucide:bar-chart-3" className="text-2xl text-chai-500"></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">Real-Time Analytics</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Track your earnings, supporter growth, and peak donation times with beautiful,
                                    easy-to-read charts.
                                </p>
                            </div>

                            {/* Feature 2 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon
                                        icon="lucide:message-circle"
                                        className="text-2xl text-chai-500"
                                    ></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">Supporter Messages</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Every donation comes with a heartfelt message. Build real connections with the
                                    people who love your work.
                                </p>
                            </div>

                            {/* Feature 3 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon icon="lucide:qr-code" className="text-2xl text-chai-500"></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">QR Code Sharing</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Generate beautiful QR codes for your page. Perfect for events, prints, or
                                    in-person interactions.
                                </p>
                            </div>

                            {/* Feature 4 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon icon="lucide:globe" className="text-2xl text-chai-500"></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">Multi-Currency Support</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Accept support from fans worldwide. Auto-convert currencies and receive payouts in
                                    your local currency.
                                </p>
                            </div>

                            {/* Feature 5 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon icon="lucide:lock" className="text-2xl text-chai-500"></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">Secure Payments</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Bank-grade encryption and trusted payment processors. Your earnings and data are
                                    always protected.
                                </p>
                            </div>

                            {/* Feature 6 */}
                            <div className="bg-white rounded-2xl p-6 shadow-soft border border-chai-200/50 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1">
                                <div className="w-12 h-12 rounded-xl bg-chai-100 flex items-center justify-center mb-4">
                                    <iconify-icon icon="lucide:puzzle" className="text-2xl text-chai-500"></iconify-icon>
                                </div>
                                <h3 className="text-lg font-bold text-chai-900 mb-2">API & Integrations</h3>
                                <p className="text-sm text-chai-600 leading-relaxed">
                                    Connect with your existing tools. Embed donation widgets on your website or stream
                                    overlay.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-12 lg:py-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
                        <div className="relative bg-chai-800 rounded-3xl p-8 sm:p-12 lg:p-14 overflow-hidden">
                            {/* Background Decoration */}
                            <div className="absolute top-0 right-0 w-150 h-150 rounded-full bg-chai-700/50 blur-3xl -translate-y-1/2 translate-x-1/4"></div>
                            <div className="absolute bottom-0 left-0 w-100 h-100 rounded-full bg-chai-600/30 blur-3xl translate-y-1/2 -translate-x-1/4"></div>

                            <div className="relative text-center max-w-3xl mx-auto">
                                <div className="w-20 h-20 rounded-2xl bg-chai-700/50 flex items-center justify-center mx-auto mb-6 border border-chai-600/50">
                                    <iconify-icon icon="lucide:coffee" className="text-4xl text-chai-300"></iconify-icon>
                                </div>
                                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-5">
                                    Ready to start receiving chai?
                                </h2>
                                <p className="text-xl text-chai-200 mb-8 leading-relaxed">
                                    Join thousands of creators who are turning appreciation into income. It's free to
                                    start, and you keep what you earn.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Link
                                        href="/authentication"
                                        id="cta-primary"
                                        className="inline-flex items-center justify-center gap-3 px-10 py-4 bg-chai-300 text-chai-900 font-bold rounded-2xl hover:bg-chai-200 transition-all shadow-lg hover:shadow-xl text-lg"
                                    >
                                        <span>Create Free Page</span>
                                        <iconify-icon icon="lucide:arrow-right" className="text-xl"></iconify-icon>
                                    </Link>
                                    <Link
                                        href="/coming-soon?page=demo"
                                        id="cta-secondary"
                                        className="inline-flex items-center justify-center gap-3 px-10 py-4 bg-transparent text-white font-semibold rounded-2xl border-2 border-chai-600 hover:bg-chai-700/50 transition-all text-lg"
                                    >
                                        <iconify-icon icon="lucide:play" className="text-xl"></iconify-icon>
                                        <span>Watch Demo</span>
                                    </Link>
                                </div>
                                <p className="mt-6 text-sm text-chai-400">
                                    No credit card required. Free forever for basic features.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />


            </div>
        </>
    );
};

export default BuyMeAChaiLanding;