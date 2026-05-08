'use client';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export default function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  const progressPct = totalSteps > 1 ? ((currentStep - 1) / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="mb-10">
      <div className="flex items-start justify-between relative">
        {/* Background track */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200 -z-10" />
        {/* Progress fill */}
        <div
          className="absolute top-4 left-0 h-0.5 bg-navy-900 -z-10 transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
        {labels.map((label, i) => {
          const step = i + 1;
          const done = currentStep > step;
          const active = currentStep === step;
          return (
            <div key={step} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                  done
                    ? 'bg-navy-900 text-white'
                    : active
                    ? 'bg-accent text-navy-900'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                {done ? '✓' : step}
              </div>
              <span
                className={`text-xs font-medium text-center leading-tight ${
                  active ? 'text-navy-900' : done ? 'text-navy-700' : 'text-slate-400'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
