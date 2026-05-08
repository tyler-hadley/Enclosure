'use client';

import React, { createContext, useContext, useState } from 'react';
import type { ContactData, EnclosureData } from '@/lib/types';

interface QuoteContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  contactData: ContactData | null;
  setContactData: (data: ContactData) => void;
  enclosureData: EnclosureData | null;
  setEnclosureData: (data: EnclosureData) => void;
}

const QuoteContext = createContext<QuoteContextType | null>(null);

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [contactData, setContactData] = useState<ContactData | null>(null);
  const [enclosureData, setEnclosureData] = useState<EnclosureData | null>(null);

  return (
    <QuoteContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        contactData,
        setContactData,
        enclosureData,
        setEnclosureData,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used within QuoteProvider');
  return ctx;
}
