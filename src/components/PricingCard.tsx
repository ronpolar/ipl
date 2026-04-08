'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface PricingCardProps {
  title: string;
  price: number;
  credits: number;
  features: string[];
  onSelect: (amount: number, credits: number) => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({ title, price, credits, features, onSelect }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <div className="flex items-baseline mb-6">
        <span className="text-4xl font-extrabold text-gray-900">₹{price}</span>
        <span className="text-gray-500 ml-1">one-time</span>
      </div>
      <div className="mb-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          {credits} Credits Included
        </span>
      </div>
      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <Check className="h-5 w-5 text-green-500 mr-2 shrink-0" />
            <span className="text-gray-600 text-sm">{feature}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={() => onSelect(price, credits)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
      >
        Buy Credits Now
      </button>
    </div>
  );
};
