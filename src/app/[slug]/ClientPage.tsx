'use client';

import { useState } from 'react';

interface User {
    _id: string;
    name: string;
    displayName?: string;
    username?: string;
    pageSlug?: string;
    bio?: string;
    image?: string;
    profileImage?: string;
    coverImage?: string;
    bannerUrl?: string;
    totalEarnings?: number;
    totalSupporters?: number;
    pageViews?: number;
    recentSupporters?: Array<{
        name: string;
        message: string;
        amount: number;
        date: string;
    }>;
    goals?: Array<{
        title: string;
        description?: string;
        targetAmount: number;
        currentAmount?: number;
    }>;
}

interface ClientPageProps {
    user: User;
    slug: string;
}

export default function ClientPage({ user, slug }: ClientPageProps) {
    const [customAmount, setCustomAmount] = useState('');
    const [activeAmount, setActiveAmount] = useState<number | null>(null);
    const [supporterName, setSupporterName] = useState('');
    const [supporterMessage, setSupporterMessage] = useState('');

    const displayName = user.displayName || user.name || 'Creator';
    const headline = user.username || user.pageSlug || slug;
    const profileImage = user.profileImage || user.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Creator&backgroundColor=F5F1E8';
    const bannerImage = user.bannerUrl || user.coverImage || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80';
    const stats = {
        totalEarnings: user.totalEarnings || 0,
        totalSupporters: user.totalSupporters || 0,
        pageViews: user.pageViews || 0,
    };

    const supporters = Array.isArray(user.recentSupporters) && user.recentSupporters.length > 0
        ? user.recentSupporters.slice(0, 5)
        : [
            { name: 'Rahul M.', message: 'Amazing work!', amount: 150, date: 'Today' },
            { name: 'Aisha K.', message: 'Love your art!', amount: 250, date: 'Yesterday' },
            { name: 'Sana P.', message: 'Keep creating ☕', amount: 50, date: '2 days ago' },
        ];

    const goals = Array.isArray(user.goals) ? user.goals : [];

    const handleQuickAmount = (amount: number) => {
        setActiveAmount(activeAmount === amount ? null : amount);
        setCustomAmount(amount.toString());
    };

    const handleSupport = () => {
        const amount = customAmount || '50';
        const name = supporterName || 'Anonymous';
        const message = supporterMessage || 'Thank you for your work!';
        alert(`☕ Thank you for supporting ${displayName}!\n\nAmount: ₹${amount}\nName: ${name}\nMessage: ${message}`);
    };

    return (
        <main className="min-h-screen bg-[#F1E6DD] text-chai-900 overflow-x-hidden">
            <section className="relative overflow-hidden pb-10 sm:pb-16 lg:pb-24 mb-10 sm:mb-16 lg:mb-22">
                <div className="absolute inset-0">
                    <img
                        src={bannerImage}
                        alt={`${displayName} banner`}
                        className="h-full w-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-chai-900/55" />
                </div>

                <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 lg:pt-20 pb-10 sm:pb-14 lg:pb-16">
                    <div className="flex flex-col lg:flex-row items-center gap-8 lg:items-end text-center lg:text-left">
                        <div className="flex-shrink-0">
                            <img
                                src={profileImage}
                                alt={`${displayName} profile`}
                                className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-4 border-white object-cover shadow-soft"
                            />
                        </div>
                        <div className="text-white max-w-3xl">
                            <p className="text-sm uppercase tracking-[0.3em] text-chai-200 mb-3">Creator page</p>
                            <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold leading-tight mb-3 sm:mb-4 break-words">Good morning, {displayName}!</h1>
                            <p className="max-w-xl text-base text-chai-200 leading-relaxed">{user.bio || 'Share your art, writing, music, or maker journey. Fans can support you with chai, messages, and extra love.'}</p>
                            <div className="mt-5 sm:mt-8 inline-flex flex-wrap gap-2 sm:gap-3">
                                <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">@{headline}</span>
                                <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">{stats.totalSupporters} supporters</span>
                                <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">₹{stats.totalEarnings}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-16 pb-16">
                <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                    <div className="rounded-[2rem] bg-white shadow-lg border border-chai-200 overflow-hidden">
                        <div className="p-5 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-8">
                                <div>
                                    <p className="text-sm font-semibold text-chai-500 uppercase tracking-[0.3em]">Support</p>
                                    <h2 className="text-3xl font-bold text-chai-900 mt-3">Buy {displayName} a chai</h2>
                                </div>
                                <div className="rounded-3xl bg-chai-50 px-4 py-3 text-sm font-semibold text-chai-700">
                                    Suggested amounts
                                </div>
                            </div>

                            {/* Quick Amount Buttons */}
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <button
                                    onClick={() => handleQuickAmount(50)}
                                    className={`quick-amount rounded-3xl border p-5 text-left transition ${
                                        activeAmount === 50
                                            ? 'ring-2 ring-chai-500 ring-offset-2 bg-chai-300'
                                            : 'border-chai-200 bg-chai-50 hover:border-chai-300 hover:bg-chai-100'
                                    }`}
                                >
                                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-chai-500">1 Chai</p>
                                    <p className="mt-3 text-2xl font-semibold text-chai-900">₹50</p>
                                </button>
                                <button
                                    onClick={() => handleQuickAmount(150)}
                                    className={`quick-amount rounded-3xl border p-5 text-left transition ${
                                        activeAmount === 150
                                            ? 'ring-2 ring-chai-500 ring-offset-2 bg-chai-300'
                                            : 'border-chai-200 bg-chai-50 hover:border-chai-300 hover:bg-chai-100'
                                    }`}
                                >
                                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-chai-500">3 Chai</p>
                                    <p className="mt-3 text-2xl font-semibold text-chai-900">₹150</p>
                                </button>
                                <button
                                    onClick={() => handleQuickAmount(250)}
                                    className={`quick-amount rounded-3xl border p-5 text-left transition ${
                                        activeAmount === 250
                                            ? 'ring-2 ring-chai-500 ring-offset-2 bg-chai-300'
                                            : 'border-chai-200 bg-chai-50 hover:border-chai-300 hover:bg-chai-100'
                                    }`}
                                >
                                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-chai-500">5 Chai</p>
                                    <p className="mt-3 text-2xl font-semibold text-chai-900">₹250</p>
                                </button>
                            </div>

                            {/* Custom Amount Input */}
                            <div className="rounded-[1.75rem] border border-chai-200 bg-chai-50 p-5 mb-6">
                                <div className="mb-3 text-sm font-semibold text-chai-700">Custom amount</div>
                                <div className="flex items-center gap-3">
                                    <span className="text-chai-700 text-lg font-semibold">₹</span>
                                    <input
                                        id="custom-amount"
                                        type="number"
                                        value={customAmount}
                                        onChange={(e) => {
                                            setCustomAmount(e.target.value);
                                            setActiveAmount(null);
                                        }}
                                        className="w-full border-none bg-transparent text-3xl font-extrabold text-chai-900 focus:outline-none focus:ring-0 focus:border-transparent p-0 placeholder:text-gray-400 placeholder:font-medium placeholder:text-base"
                                        placeholder="Enter custom amount..."
                                    />
                                </div>
                            </div>

                            {/* Support Preview */}
                            <div className="rounded-[1.75rem] bg-white border border-chai-200 p-6 shadow-sm">
                                <div className="mb-4 text-sm font-semibold text-chai-700">Support preview</div>
                                <div className="space-y-4">
                                    <div className="rounded-3xl border border-chai-200 bg-chai-50 p-4">
                                        <p className="text-sm text-chai-500">Supporter Name</p>
                                        <input
                                            id="supporter-name"
                                            value={supporterName}
                                            onChange={(e) => setSupporterName(e.target.value)}
                                            className="mt-2 w-full text-base text-chai-900 bg-transparent border-none focus:outline-none focus:ring-0 focus:border-transparent p-0"
                                            placeholder="Enter your name..."
                                        />
                                    </div>
                                    <div className="rounded-3xl border border-chai-200 bg-chai-50 p-4">
                                        <p className="text-sm text-chai-500">Supporter Message</p>
                                        <input
                                            id="supporter-message"
                                            type="text"
                                            value={supporterMessage}
                                            onChange={(e) => setSupporterMessage(e.target.value)}
                                            className="mt-2 w-full text-base text-chai-900 bg-transparent border-none focus:outline-none focus:ring-0 focus:border-transparent p-0"
                                            placeholder="Enter your message..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Support Button */}
                            <button
                                className="mt-8 w-full rounded-[1.75rem] bg-chai-800 px-6 py-4 text-lg font-semibold text-white shadow-soft hover:bg-chai-900 transition"
                                onClick={handleSupport}
                            >
                                Support {displayName} ☕
                            </button>
                        </div>
                    </div>

                    <aside className="space-y-6">
                        {goals.length > 0 && (
                            <div className="rounded-[2rem] bg-white p-6 shadow-lg border border-chai-200">
                                <h3 className="text-lg font-bold text-chai-900 mb-3">Active goal</h3>
                                {goals.slice(0, 1).map((goal: any, index: number) => {
                                    const progress = Math.min(100, Math.round(((goal.currentAmount || 0) / Math.max(goal.targetAmount || 1, 1)) * 100));
                                    return (
                                        <div key={`${goal.title}-${index}`} className="rounded-3xl bg-chai-50 p-4">
                                            <div className="flex items-center justify-between gap-3 mb-2">
                                                <p className="text-sm font-semibold text-chai-900">{goal.title}</p>
                                                <p className="text-sm font-semibold text-chai-700">₹{goal.targetAmount || 0}</p>
                                            </div>
                                            <p className="text-sm text-chai-600">{goal.description || 'A milestone your supporters can help achieve.'}</p>
                                            <div className="mt-4 h-2.5 w-full rounded-full bg-white overflow-hidden">
                                                <div className="h-full rounded-full bg-chai-500" style={{ width: `${progress}%` }}></div>
                                            </div>
                                            <p className="mt-2 text-xs text-chai-500">{progress}% funded • ₹{goal.currentAmount || 0} raised</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="rounded-[2rem] bg-white p-6 shadow-lg border border-chai-200">
                            <h3 className="text-lg font-bold text-chai-900 mb-3">Recent supporters</h3>
                            <div className="space-y-4">
                                {supporters.map((supporter, index) => (
                                    <div key={index} className="rounded-3xl bg-chai-50 p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-semibold text-chai-900">{supporter.name}</p>
                                                <p className="text-xs text-chai-500">{supporter.date || 'Recently'}</p>
                                            </div>
                                            <p className="text-sm font-semibold text-chai-700">₹{supporter.amount || 0}</p>
                                        </div>
                                        <p className="mt-3 text-sm text-chai-700">{supporter.message || 'Thank you for your support!'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}
