'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  userId: string;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ 
  isOpen, 
  onClose, 
  amount, 
  userId
}) => {
  // Initializing state to 'waiting' since the modal is only rendered when active.
  // This avoids calling setStatus inside useEffect which triggers cascading renders.
  const [status, setStatus] = useState<'waiting' | 'success'>('waiting');
  
  // Use environment variables for UPI details
  const upiId = process.env.NEXT_PUBLIC_UPI_ID || 'aman@upi';
  const upiName = process.env.NEXT_PUBLIC_UPI_NAME || 'Aman';

  // UPI URL Format: upi://pay?pa=[UPI_ID]&pn=[NAME]&am=[AMOUNT]&cu=INR&tn=[TRANSACTION_NOTE]
  const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Credits for ${userId}`)}`;

  useEffect(() => {
    if (!isOpen || !userId) return;

    // Real-time listener to show success inside the modal
    const unsub = onSnapshot(doc(db, "users", userId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data?.is_paid) {
          setStatus('success');
          // Automatically close the modal after 3 seconds of success animation
          const timer = setTimeout(() => {
            onClose();
          }, 3000);
          return () => clearTimeout(timer);
        }
      }
    });

    return () => unsub();
  }, [isOpen, userId, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl p-8 max-w-md w-full relative overflow-hidden shadow-2xl"
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors z-10"
        >
          <X size={24} />
        </button>

        <div className="text-center">
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="py-12 flex flex-col items-center"
              >
                <div className="bg-green-100 p-4 rounded-full mb-6">
                  <CheckCircle2 size={64} className="text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Confirmed!</h2>
                <p className="text-gray-600">Success! Credits Added. Redirecting...</p>
              </motion.div>
            ) : (
              <motion.div
                key="payment"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Complete Your Payment</h2>
                <p className="text-gray-600 mb-6 text-sm">Scan the QR code below using any UPI app to pay ₹{amount}</p>
                
                <div className="bg-gray-50 p-6 rounded-2xl flex justify-center mb-6 border border-gray-100 shadow-inner">
                  <QRCodeSVG value={upiUrl} size={220} includeMargin={true} level="M" />
                </div>

                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-3 text-blue-600 mb-2 bg-blue-50 px-4 py-2 rounded-full font-semibold text-sm">
                    <Loader2 className="animate-spin" size={18} />
                    <span>Waiting for confirmation...</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 uppercase tracking-wider">Automated Zero-Fee Payment System</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
