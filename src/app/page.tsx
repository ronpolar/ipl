'use client';

import { useState, useEffect } from 'react';
import { SubscriptionLock } from '@/components/SubscriptionLock';
import { db } from '@/lib/firebase';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { CreditCard, Zap, LogOut, User, RefreshCw } from 'lucide-react';

export default function Home() {
  const [isPaid, setIsPaid] = useState(false);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('demo-user-123');
  const [tempUserId, setTempUserId] = useState('demo-user-123');

  useEffect(() => {
    if (!userId) return;
    setLoading(true);

    // Initial fetch and check if document exists
    const initUser = async () => {
      try {
        const userRef = doc(db, "users", userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          // Create a default doc for new users
          await setDoc(userRef, {
            is_paid: false,
            credits: 0,
            upi_vpa: '',
            created_at: new Date().toISOString()
          });
          setIsPaid(false);
          setCredits(0);
        } else {
          const data = userDoc.data();
          setIsPaid(data.is_paid || false);
          setCredits(data.credits || 0);
        }
      } catch (err) {
        console.error('Error initializing user:', err);
      } finally {
        setLoading(false);
      }
    };

    initUser();

    // Real-time listener for the dashboard
    const unsub = onSnapshot(doc(db, "users", userId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setIsPaid(data.is_paid || false);
        setCredits(data.credits || 0);
      }
    });

    return () => unsub();
  }, [userId]);

  const handleUserSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempUserId.trim()) {
      setUserId(tempUserId.trim());
    }
  };

  const handlePaymentSuccess = (newCredits: number) => {
    setIsPaid(true);
    setCredits(newCredits);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-blue-600" size={40} />
          <p className="text-gray-500 font-medium animate-pulse">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* Subscription Lock Overlay */}
      {!isPaid && (
        <SubscriptionLock 
          isPaid={isPaid}
          userId={userId}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Main Content (App Dashboard) */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-200">
              <Zap size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Credit System</h1>
              <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                <User size={14} />
                <span className="font-medium">User ID: {userId}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="bg-white border border-gray-200 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-sm flex-1 md:flex-none justify-center">
              <Zap className="text-yellow-500 fill-yellow-500" size={20} />
              <span className="font-bold text-lg">{credits} <span className="text-gray-400 font-normal text-sm">Credits</span></span>
            </div>
            
            <form onSubmit={handleUserSwitch} className="flex gap-2">
              <input 
                type="text" 
                value={tempUserId}
                onChange={(e) => setTempUserId(e.target.value)}
                placeholder="Switch User ID"
                className="bg-white border border-gray-200 px-4 py-3 rounded-2xl text-sm w-32 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
              />
              <button type="submit" className="p-3 rounded-2xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm text-blue-600">
                <RefreshCw size={20} />
              </button>
            </form>

            <button className="p-3 rounded-2xl bg-white border border-gray-200 hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm group">
              <LogOut size={20} className="text-gray-400 group-hover:text-red-600" />
            </button>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center group hover:scale-[1.02] transition-transform cursor-pointer">
            <div className="bg-blue-50 p-6 rounded-[1.5rem] mb-6 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <CreditCard size={32} />
            </div>
            <h2 className="text-xl font-bold mb-2">Buy More Credits</h2>
            <p className="text-gray-500 mb-6 text-sm leading-relaxed">Need more power? Top up your credits instantly via our zero-fee UPI system.</p>
            <button 
              onClick={() => setIsPaid(false)}
              className="mt-auto w-full py-3 rounded-xl border-2 border-blue-600 text-blue-600 font-bold hover:bg-blue-600 hover:text-white transition-all"
            >
              Add Credits
            </button>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center group hover:scale-[1.02] transition-transform cursor-pointer">
            <div className="bg-green-50 p-6 rounded-[1.5rem] mb-6 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <Zap size={32} />
            </div>
            <h2 className="text-xl font-bold mb-2">Use Premium Tools</h2>
            <p className="text-gray-500 mb-6 text-sm leading-relaxed">Access all premium AI features and advanced analytics with your credits.</p>
            <button className="mt-auto w-full py-3 rounded-xl bg-gray-900 text-white font-bold hover:bg-black transition-all shadow-lg shadow-gray-300">
              Launch App
            </button>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center group hover:scale-[1.02] transition-transform cursor-pointer">
             <div className="bg-purple-50 p-6 rounded-[1.5rem] mb-6 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <RefreshCw size={32} />
            </div>
            <h2 className="text-xl font-bold mb-2">Transaction History</h2>
            <p className="text-gray-500 mb-6 text-sm leading-relaxed">View all your previous credit purchases and automated UPI confirmations.</p>
             <button className="mt-auto text-purple-600 font-bold hover:underline decoration-2 underline-offset-4">
              View History
            </button>
          </div>
        </div>

        <footer className="mt-20 text-center">
           <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Powered by Firebase Real-time Webhooks
           </div>
        </footer>
      </div>
    </main>
  );
}

const Loader2 = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
