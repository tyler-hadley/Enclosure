'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { QuoteProvider, useQuote } from '@/context/QuoteContext';
import StepIndicator from '@/components/ui/StepIndicator';
import ContactStep from '@/components/steps/ContactStep';
import EnclosureStep from '@/components/steps/EnclosureStep';
import QuoteStep from '@/components/steps/QuoteStep';

const STEP_LABELS = ['Contact Info', 'Enclosure Config', 'Quote Summary'];

function QuoteContent() {
  const { currentStep } = useQuote();

  const steps = [ContactStep, EnclosureStep, QuoteStep];
  const Step = steps[currentStep - 1];

  return (
    <div>
      <StepIndicator currentStep={currentStep} totalSteps={3} labels={STEP_LABELS} />
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <Step />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function QuotePage() {
  return (
    <QuoteProvider>
      <QuoteContent />
    </QuoteProvider>
  );
}
