'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useQuote } from '@/context/QuoteContext';
import { calculateQuote } from '@/lib/calculations';
import VisualizationToggle from '@/components/visualization/VisualizationToggle';
import Enclosure2D from '@/components/visualization/Enclosure2D';
import type { FullQuoteData } from '@/lib/types';
import { ArrowLeft, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const Enclosure3D = dynamic(
  () => import('@/components/visualization/Enclosure3D'),
  {
    ssr: false,
    loading: () => (
      <div className="h-[420px] w-full rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading 3D view...</div>
      </div>
    ),
  }
);

const PANEL_LABELS: Record<string, string> = {
  barrierSeptumComposite: 'Barrier Septum Composite',
  barrierBackedComposite: 'Barrier Backed Composite',
};

const MOUNTING_LABELS: Record<string, string> = {
  floor: 'Floor Mount',
  wall: 'Wall Mount',
  ceiling: 'Ceiling Mount',
  suspended: 'Suspended',
};

function generateQuoteNumber(): string {
  const now = new Date();
  const dateStr =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DDS-${dateStr}-${rand}`;
}

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

export default function QuoteStep() {
  const { contactData, enclosureData, setCurrentStep } = useQuote();
  const [vizMode, setVizMode] = useState<'2d' | '3d'>('2d');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [quoteNumber] = useState(() => generateQuoteNumber());

  const breakdown = useMemo(
    () => (enclosureData ? calculateQuote(enclosureData) : null),
    [enclosureData]
  );

  if (!contactData || !enclosureData || !breakdown) {
    return (
      <div className="text-center py-12 text-slate-500">
        Please complete the previous steps first.
      </div>
    );
  }

  const quotePayload: FullQuoteData = {
    contact: contactData,
    enclosure: enclosureData,
    breakdown,
    quoteNumber,
    quoteDate: new Date().toISOString(),
  };

  async function handleSubmit() {
    setSubmitState('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/send-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quotePayload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Request failed');
      }
      setSubmitState('success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'An unexpected error occurred.');
      setSubmitState('error');
    }
  }

  if (submitState === 'success') {
    return (
      <div className="text-center py-16 space-y-4">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
        <h2 className="text-2xl font-bold text-navy-900">Quote Submitted!</h2>
        <p className="text-slate-600 max-w-md mx-auto">
          Your quote <span className="font-semibold text-navy-900">#{quoteNumber}</span> has been sent.
          Check your email ({contactData.email}) for the PDF quote, and a DDS representative will follow up shortly.
        </p>
        <p className="text-xs text-slate-400 mt-4">This quote is valid for 30 days.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-navy-900">Quote Summary</h2>
        <p className="text-slate-500 text-sm mt-1">
          Quote <span className="font-semibold text-navy-700">#{quoteNumber}</span> — prepared for{' '}
          <span className="font-semibold">{contactData.companyName}</span>
        </p>
      </div>

      {/* Enclosure Config Summary */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Enclosure Type</div>
          <div className="font-medium text-slate-800 mt-0.5">{enclosureData.sideCount}-Sided{enclosureData.hasRoof ? ' + Roof' : ''}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Panel Type</div>
          <div className="font-medium text-slate-800 mt-0.5">{PANEL_LABELS[enclosureData.panelType]}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Height</div>
          <div className="font-medium text-slate-800 mt-0.5">{enclosureData.height} ft</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Mounting</div>
          <div className="font-medium text-slate-800 mt-0.5">{MOUNTING_LABELS[enclosureData.mountingMethod]}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Color</div>
          <div className="font-medium text-slate-800 capitalize mt-0.5">{enclosureData.color}</div>
        </div>
      </div>

      {/* Visualization */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700">Enclosure Drawing</h3>
          <VisualizationToggle mode={vizMode} onChange={setVizMode} />
        </div>
        {vizMode === '2d' ? (
          <Enclosure2D enclosure={enclosureData} />
        ) : (
          <Enclosure3D enclosure={enclosureData} />
        )}
        {vizMode === '3d' && (
          <p className="text-xs text-slate-400 text-center">
            Click and drag to rotate • Scroll to zoom • Right-click to pan
          </p>
        )}
      </div>

      {/* Pricing Table */}
      <div>
        <h3 className="text-base font-semibold text-slate-700 mb-3">Pricing Detail</h3>
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-900 text-white">
                <th className="text-left px-4 py-3 font-semibold">Description</th>
                <th className="text-right px-4 py-3 font-semibold">Qty / Area</th>
                <th className="text-right px-4 py-3 font-semibold">Unit Price</th>
                <th className="text-right px-4 py-3 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.lineItems.map((li, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="px-4 py-3 text-slate-800">{li.label}</td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {li.area != null ? `${li.area.toFixed(1)} sqft` : li.quantity}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    ${li.unitPrice.toFixed(2)}{li.area != null ? '/sqft' : '/ea'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    ${li.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-navy-900 text-white">
                <td colSpan={3} className="px-4 py-3 font-bold">
                  TOTAL
                </td>
                <td className="px-4 py-3 text-right font-bold text-lg">
                  ${breakdown.total.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          * Prices are in USD and valid for 30 days. Shipping and installation not included.
        </p>
      </div>

      {/* Error state */}
      {submitState === 'error' && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Failed to submit quote</div>
            <div className="text-sm mt-0.5">{errorMsg}</div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-2">
        <button
          type="button"
          onClick={() => setCurrentStep(2)}
          disabled={submitState === 'loading'}
          className="flex items-center gap-2 px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-semibold text-sm disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitState === 'loading'}
          className="flex items-center gap-2 px-8 py-3 bg-accent text-navy-900 rounded-lg hover:bg-yellow-400 transition-colors font-bold text-sm disabled:opacity-50"
        >
          {submitState === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending Quote...
            </>
          ) : (
            <>
              Submit Quote
              <CheckCircle className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
