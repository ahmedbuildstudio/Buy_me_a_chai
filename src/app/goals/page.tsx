'use client';
import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Icon } from '@iconify-icon/react';
import Link from 'next/link';

export default function GoalsPage() {
  interface Goal {
    _id?: string;
    title: string;
    description?: string;
    targetAmount: number;
    currentAmount?: number;
    createdAt?: string;
  }
  const { data: session } = useSession();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [editGoal, setEditGoal] = useState({ title: '', targetAmount: '', description: '' });
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      fetchGoals();
    }
  }, [session]);

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        const fetchedGoals = Array.isArray(data.user?.goals) ? data.user.goals : [];
        setGoals(fetchedGoals);
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

  const openEditModal = (goal: Goal, index: number) => {
    setEditGoal({
      title: goal.title || '',
      targetAmount: (goal.targetAmount ?? '').toString(),
      description: goal.description || '',
    });
    setEditIndex(index);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditGoal({ title: '', targetAmount: '', description: '' });
    setEditIndex(null);
  };

  const handleEditSave = async () => {
    if (editIndex === null) return;
    const existing = goals[editIndex] || { title: '', targetAmount: 0, description: '' };
    const updatedGoal: Goal = {
      ...existing,
      title: editGoal.title,
      targetAmount: Number(editGoal.targetAmount),
      description: editGoal.description,
    };
    const updatedGoals = goals.map((g, i) => (i === editIndex ? updatedGoal : g));
    await submitGoalsUpdate(updatedGoals);
    closeEditModal();
  };

  const handleDelete = async (index: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this goal?');
    if (!confirmDelete) return;
    const updatedGoals = goals.filter((_, i) => i !== index);
    await submitGoalsUpdate(updatedGoals);
  };

  const submitGoalsUpdate = async (updatedGoals: Goal[]) => {
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goals: updatedGoals }),
      });
      if (response.ok) {
        await fetchGoals();
      } else {
        const err = await response.json();
        console.error('Failed to update goals:', err);
      }
    } catch (e) {
      console.error('Error updating goals:', e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-chai-50 flex items-center justify-center">
        <div className="text-chai-700 text-lg font-medium">Loading goals...</div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .grain-overlay {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          opacity: 0.03;
          pointer-events: none;
        }
        .shadow-soft { box-shadow: 0 4px 20px rgba(45, 37, 32, 0.06); }
        .shadow-soft-lg { box-shadow: 0 8px 40px rgba(45, 37, 32, 0.08); }
        .shadow-warm { box-shadow: 0 4px 20px rgba(212, 165, 116, 0.15); }
        .goal-card {
          transition: all 0.3s ease;
        }
        .goal-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 40px rgba(45, 37, 32, 0.08);
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .goal-enter {
          animation: slideUp 0.4s ease-out forwards;
        }
        .modal-enter {
          animation: fadeIn 0.25s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        input:focus, textarea:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(212,165,116,0.2);
          border-color: #D4A574;
        }
      `}</style>

      <div className="min-h-screen bg-[#F1E6DD] relative overflow-hidden">
        <div className="grain-overlay fixed inset-0 z-0"></div>
        
        {/* Decorative Background Blobs */}
        <div className="fixed top-0 right-0 w-96 h-96 rounded-full bg-chai-300/10 blur-3xl pointer-events-none z-0"></div>
        <div className="fixed bottom-0 left-0 w-96 h-96 rounded-full bg-chai-400/10 blur-3xl pointer-events-none z-0"></div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <Link 
                href="/dashboard" 
                className="inline-flex items-center gap-2 text-chai-600 hover:text-chai-800 transition-colors mb-2"
              >
                <Icon icon="lucide:arrow-left" className="text-lg" />
                <span className="text-sm font-medium">Back to Dashboard</span>
              </Link>
              <h1 className="text-3xl font-bold text-chai-900">Your Goals</h1>
              <p className="text-sm text-chai-600 mt-1">Track your fundraising goals and progress</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-chai-500 bg-white px-3 py-1.5 rounded-full border border-chai-200 shadow-soft">
                {goals.length} {goals.length === 1 ? 'Goal' : 'Goals'}
              </span>
            </div>
          </div>

          {/* Goals Grid */}
          {goals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {goals.map((goal, idx) => {
                const progress = Math.min(
                  100,
                  Math.round(((goal.currentAmount || 0) / Math.max(goal.targetAmount || 1, 1)) * 100)
                );
                return (
                  <div 
                    key={`${goal.title}-${idx}`} 
                    className="goal-card goal-enter bg-white rounded-3xl shadow-soft border border-chai-200/50 p-6 flex flex-col"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-bold text-chai-900 truncate">{goal.title}</h4>
                        <p className="text-xs text-chai-500 mt-0.5">Target: {formatCurrency(goal.targetAmount)}</p>
                      </div>
                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        <button 
                          onClick={() => openEditModal(goal, idx)} 
                          className="p-2 rounded-xl hover:bg-chai-50 transition-colors text-chai-500 hover:text-chai-700"
                          aria-label="Edit goal"
                        >
                          <Icon icon="lucide:pencil" className="text-base" />
                        </button>
                        <button 
                          onClick={() => handleDelete(idx)} 
                          className="p-2 rounded-xl hover:bg-red-50 transition-colors text-chai-500 hover:text-red-600"
                          aria-label="Delete goal"
                        >
                          <Icon icon="lucide:trash-2" className="text-base" />
                        </button>
                      </div>
                    </div>

                    {/* Description */}
                    {goal.description && (
                      <p className="text-sm text-chai-600 mb-4 line-clamp-2 flex-1">
                        {goal.description}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-chai-700">{progress}% funded</span>
                        <span className="text-chai-500">{formatCurrency(goal.currentAmount || 0)} raised</span>
                      </div>
                      <div className="w-full bg-chai-100 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="h-2.5 rounded-full transition-all duration-1000 ease-out"
                          style={{ 
                            width: `${progress}%`,
                            background: progress >= 100 
                              ? 'linear-gradient(90deg, #2D2520, #D4A574)' 
                              : 'linear-gradient(90deg, #D4A574, #B88355)'
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="mt-4 flex items-center gap-2">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                        progress >= 100 
                          ? 'bg-green-100 text-green-700' 
                          : progress >= 50 
                            ? 'bg-chai-100 text-chai-700' 
                            : 'bg-chai-50 text-chai-600'
                      }`}>
                        {progress >= 100 ? '🎉 Completed' : progress >= 50 ? '🚀 Halfway' : '📌 In Progress'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-soft border border-chai-200/50 p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-chai-100 flex items-center justify-center mx-auto mb-4">
                <Icon icon="lucide:target" className="text-3xl text-chai-400" />
              </div>
              <h3 className="text-xl font-semibold text-chai-900 mb-2">No Goals Yet</h3>
              <p className="text-chai-600 max-w-md mx-auto">
                You haven't set any financial goals yet. Goals encourage more support from your fans!
              </p>
              <Link 
                href="/dashboard" 
                className="inline-block mt-6 px-6 py-3 bg-chai-800 text-white rounded-xl font-semibold hover:bg-chai-900 transition-colors shadow-soft hover:shadow-warm"
              >
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Edit Goal Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-soft-lg border border-chai-200/50 w-full max-w-md modal-enter p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-chai-900">Edit Goal</h2>
              <button 
                onClick={closeEditModal}
                className="w-8 h-8 rounded-lg bg-chai-50 flex items-center justify-center hover:bg-chai-100 transition-colors"
              >
                <Icon icon="lucide:x" className="text-chai-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Title</label>
                <input
                  type="text"
                  value={editGoal.title}
                  onChange={(e) => setEditGoal({ ...editGoal, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                  placeholder="Enter goal title"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Target Amount</label>
                <div className="relative">
                  <span className="absolute mt-3 ml-4 text-chai-500 font-medium">₹</span>
                  <input
                    type="number"
                    value={editGoal.targetAmount}
                    onChange={(e) => setEditGoal({ ...editGoal, targetAmount: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 focus:bg-white focus:outline-none focus:border-chai-400 transition-all"
                    placeholder="Enter target amount"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-chai-700 mb-2 uppercase tracking-wider">Description</label>
                <textarea
                  value={editGoal.description}
                  onChange={(e) => setEditGoal({ ...editGoal, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border-2 border-chai-200 bg-chai-50 text-sm text-chai-800 placeholder:text-chai-400 focus:bg-white focus:outline-none focus:border-chai-400 transition-all resize-none"
                  placeholder="Describe your goal..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={closeEditModal} 
                className="flex-1 py-3 border-2 border-chai-200 text-chai-700 font-semibold rounded-xl hover:bg-chai-50 transition-all text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleEditSave} 
                className="flex-1 py-3 bg-chai-800 text-white font-semibold rounded-xl hover:bg-chai-900 transition-all shadow-soft hover:shadow-warm text-sm"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}