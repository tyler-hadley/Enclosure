'use client';

interface VisualizationToggleProps {
  mode: '2d' | '3d';
  onChange: (mode: '2d' | '3d') => void;
}

export default function VisualizationToggle({ mode, onChange }: VisualizationToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 w-fit">
      <button
        type="button"
        onClick={() => onChange('2d')}
        className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
          mode === '2d'
            ? 'bg-white text-navy-900 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        2D Diagram
      </button>
      <button
        type="button"
        onClick={() => onChange('3d')}
        className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
          mode === '3d'
            ? 'bg-white text-navy-900 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        3D View
      </button>
    </div>
  );
}
