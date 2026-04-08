'use client';

import React, { useState, useEffect } from 'react';
import { PricingCard } from './PricingCard';
import { PaymentModal } from './PaymentModal';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface SubscriptionLockProps {
  isPaid: boolean;
  userId: string;
  onPaymentSuccess: (credits: number) => void;
}

export const SubscriptionLock: React.FC<SubscriptionLockProps> = ({ 
  isPaid, 
  userId, 
  onPaymentSuccess
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ amount: number; credits: number } | null>(null);

  useEffect(() => {
    if (!userId || isPaid) return;

    // Real-time listener for user document
    const unsub = onSnapshot(doc(db, "users", userId), (doc) => {
      const data = doc.data();
      if (data?.is_paid) {
        onPaymentSuccess(data.credits);
        setIsModalOpen(false);
      }
    });

    return () => unsub();
  }, [userId, isPaid, onPaymentSuccess]);

  if (isPaid) return null;

  const handlePlanSelect = (amount: number, credits: number) => {
    setSelectedPlan({ amount, credits });
    setIsModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gray-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-4xl w-full text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">Subscribe to Unlock Access</h1>
        <p className="text-gray-300 text-lg">Choose a credit pack to continue using the application.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl w-full">
        <PricingCard 
          title="Starter"
          price={99}
          credits={1000}
          features={["Basic access", "1000 Credits", "Standard Support"]}
          onSelect={handlePlanSelect}
        />
        <PricingCard 
          title="Pro"
          price={299}
          credits={5000}
          features={["Full access", "5000 Credits", "Priority Support", "Advanced Analytics"]}
          onSelect={handlePlanSelect}
        />
        <PricingCard 
          title="Elite"
          price={999}
          credits={20000}
          features={["Lifetime access", "20000 Credits", "24/7 Support", "Custom Integration"]}
          onSelect={handlePlanSelect}
        />
      </div>

      {selectedPlan && (
        <PaymentModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          amount={selectedPlan.amount}
          userId={userId}
        />
      )}
    </div>
  );
};
