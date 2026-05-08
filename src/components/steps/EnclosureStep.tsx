'use client';

import { useEffect } from 'react';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { enclosureSchema } from '@/lib/schemas';
import { useQuote } from '@/context/QuoteContext';
import FormField, { inputClass, selectClass } from '@/components/ui/FormField';
import type { EnclosureData, SideCount } from '@/lib/types';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const SIDE_CONFIGS: Record<
  SideCount,
  { fields: Array<keyof EnclosureData['sideLengths']>; labels: Partial<Record<keyof EnclosureData['sideLengths'], string>> }
> = {
  1: { fields: ['front'], labels: { front: 'Wall Length (ft)' } },
  2: { fields: ['front', 'left'], labels: { front: 'Wall 1 Length (ft)', left: 'Wall 2 Length (ft)' } },
  3: {
    fields: ['back', 'left', 'right'],
    labels: { back: 'Back Width (ft)', left: 'Left Side Depth (ft)', right: 'Right Side Depth (ft)' },
  },
  4: {
    fields: ['front', 'back', 'left', 'right'],
    labels: { front: 'Front Length (ft)', back: 'Back Length (ft)', left: 'Left Side (ft)', right: 'Right Side (ft)' },
  },
};

const SIDE_DESCRIPTIONS: Record<SideCount, { name: string; description: string }> = {
  1: { name: '1-Sided', description: 'Single curtain wall' },
  2: { name: '2-Sided', description: 'L-shape corner enclosure' },
  3: { name: '3-Sided', description: 'U-shape, open front' },
  4: { name: '4-Sided', description: 'Full box enclosure' },
};

const COLOR_OPTIONS: Array<{ value: EnclosureData['color']; label: string; bgClass: string; textClass: string }> = [
  { value: 'gray', label: 'Gray', bgClass: 'bg-gray-400', textClass: 'text-white' },
  { value: 'white', label: 'White', bgClass: 'bg-white border-2 border-gray-200', textClass: 'text-gray-700' },
  { value: 'black', label: 'Black', bgClass: 'bg-gray-900', textClass: 'text-white' },
  { value: 'tan', label: 'Tan', bgClass: 'bg-amber-200', textClass: 'text-amber-900' },
];

const ADD_ON_OPTIONS = [
  { key: 'ventBaffle' as const, label: 'Vent Baffle', description: 'Acoustic vent with baffle for airflow' },
  { key: 'window' as const, label: 'Window', description: 'Transparent viewing window panel' },
  { key: 'slideByDoor' as const, label: 'Slide-By Door Access', description: 'Sliding panel door for personnel access' },
  { key: 'stripCurtain' as const, label: 'Strip Curtain Access', description: 'PVC strip curtain for forklift access' },
];

const DEFAULT_ADDON = { enabled: false, quantity: 0 };

export default function EnclosureStep() {
  const { setEnclosureData, setCurrentStep, enclosureData, contactData } = useQuote();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<EnclosureData>({
    resolver: zodResolver(enclosureSchema),
    defaultValues: enclosureData ?? {
      sideCount: 4,
      hasRoof: false,
      mountingMethod: 'floor',
      height: undefined,
      sideLengths: {},
      panelType: 'barrierSeptumComposite',
      addOns: {
        ventBaffle: DEFAULT_ADDON,
        window: DEFAULT_ADDON,
        slideByDoor: DEFAULT_ADDON,
        stripCurtain: DEFAULT_ADDON,
      },
      color: 'gray',
    },
  });

  const sideCount = useWatch({ control, name: 'sideCount' });
  const addOns = useWatch({ control, name: 'addOns' });

  // Reset side lengths and roof when sideCount changes
  useEffect(() => {
    setValue('sideLengths', {});
    if (sideCount < 3) {
      setValue('hasRoof', false);
    }
  }, [sideCount, setValue]);

  function onSubmit(data: EnclosureData) {
    setEnclosureData(data);
    setCurrentStep(3);
  }

  const sideConfig = SIDE_CONFIGS[sideCount as SideCount] ?? SIDE_CONFIGS[4];
  const encErrors = errors as typeof errors & { sideLengths?: Record<string, { message?: string }> };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy-900">Enclosure Configuration</h2>
        <p className="text-slate-500 text-sm mt-1">
          Configure your noise barrier curtain panel enclosure.
          {contactData && (
            <span className="text-navy-700 font-medium"> Quoting for {contactData.companyName}.</span>
          )}
        </p>
      </div>

      {/* Number of Sides */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Number of Sides <span className="text-red-500">*</span>
        </label>
        <Controller
          name="sideCount"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {([1, 2, 3, 4] as SideCount[]).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => field.onChange(n)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    field.value === n
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-navy-500'
                  }`}
                >
                  <div className="font-bold text-lg">{SIDE_DESCRIPTIONS[n].name}</div>
                  <div className={`text-xs mt-1 ${field.value === n ? 'text-slate-300' : 'text-slate-500'}`}>
                    {SIDE_DESCRIPTIONS[n].description}
                  </div>
                </button>
              ))}
            </div>
          )}
        />
      </div>

      {/* Roof Option */}
      <div className="flex items-start gap-3">
        <Controller
          name="hasRoof"
          control={control}
          render={({ field }) => (
            <input
              type="checkbox"
              id="hasRoof"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              disabled={sideCount < 3}
              className={`mt-0.5 w-4 h-4 rounded accent-navy-900 ${
                sideCount < 3 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
              }`}
            />
          )}
        />
        <label
          htmlFor="hasRoof"
          className={`text-sm font-medium ${sideCount < 3 ? 'text-slate-400 cursor-not-allowed' : 'text-slate-700 cursor-pointer'}`}
        >
          Include Roof
          {sideCount < 3 && (
            <span className="ml-2 text-xs text-slate-400 font-normal">(requires 3 or 4 sides)</span>
          )}
        </label>
        {errors.hasRoof && <p className="text-xs text-red-500">{errors.hasRoof.message}</p>}
      </div>

      {/* Mounting Method */}
      <FormField label="Mounting Method" required error={errors.mountingMethod?.message}>
        <select className={selectClass} {...register('mountingMethod')}>
          <option value="floor">Floor Mount</option>
          <option value="wall">Wall Mount</option>
          <option value="ceiling">Ceiling Mount</option>
          <option value="suspended">Suspended</option>
        </select>
      </FormField>

      {/* Height */}
      <FormField label="Enclosure Height (ft)" required error={errors.height?.message}>
        <input
          type="number"
          step="0.5"
          min="1"
          className={inputClass}
          placeholder="e.g. 8"
          {...register('height', { valueAsNumber: true })}
        />
      </FormField>

      {/* Side Lengths */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Side Dimensions (ft) <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sideConfig.fields.map((field) => (
            <FormField
              key={field}
              label={sideConfig.labels[field] ?? field}
              required
              error={encErrors.sideLengths?.[field]?.message}
            >
              <input
                type="number"
                step="0.5"
                min="0.5"
                className={inputClass}
                placeholder="e.g. 12"
                {...register(`sideLengths.${field}` as const, { valueAsNumber: true })}
              />
            </FormField>
          ))}
        </div>
      </div>

      {/* Panel Type */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Panel Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              value: 'barrierSeptumComposite' as const,
              label: 'Barrier Septum Composite',
              description: 'High-performance septum core panel — maximum noise reduction',
            },
            {
              value: 'barrierBackedComposite' as const,
              label: 'Barrier Backed Composite',
              description: 'Barrier-backed composite panel — excellent value performance',
            },
          ].map((opt) => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                'barrierSeptumComposite' === opt.value ? '' : ''
              }`}
            >
              <Controller
                name="panelType"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value={opt.value}
                    checked={field.value === opt.value}
                    onChange={() => field.onChange(opt.value)}
                    className="mt-1 accent-navy-900"
                  />
                )}
              />
              <div>
                <div className="font-semibold text-sm text-slate-800">{opt.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{opt.description}</div>
              </div>
            </label>
          ))}
        </div>
        {errors.panelType && <p className="text-xs text-red-500 mt-1">{errors.panelType.message}</p>}
      </div>

      {/* Add-Ons */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">Add-Ons</label>
        <div className="space-y-3">
          {ADD_ON_OPTIONS.map(({ key, label, description }) => (
            <div
              key={key}
              className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 bg-white"
            >
              <Controller
                name={`addOns.${key}.enabled`}
                control={control}
                render={({ field }) => (
                  <input
                    type="checkbox"
                    id={`addon-${key}`}
                    checked={field.value}
                    onChange={(e) => {
                      field.onChange(e.target.checked);
                      if (!e.target.checked) {
                        setValue(`addOns.${key}.quantity`, 0);
                      } else {
                        setValue(`addOns.${key}.quantity`, 1);
                      }
                    }}
                    className="w-4 h-4 rounded accent-navy-900 cursor-pointer flex-shrink-0"
                  />
                )}
              />
              <label htmlFor={`addon-${key}`} className="flex-1 cursor-pointer">
                <div className="font-medium text-sm text-slate-800">{label}</div>
                <div className="text-xs text-slate-500">{description}</div>
              </label>
              {addOns?.[key]?.enabled && (
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-600 whitespace-nowrap">Qty:</label>
                  <input
                    type="number"
                    min="1"
                    className="w-16 px-2 py-1 border border-slate-300 rounded text-sm text-center"
                    {...register(`addOns.${key}.quantity`, { valueAsNumber: true })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Color Preference <span className="text-red-500">*</span>
        </label>
        <Controller
          name="color"
          control={control}
          render={({ field }) => (
            <div className="flex gap-3 flex-wrap">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => field.onChange(opt.value)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg transition-all ${
                    field.value === opt.value
                      ? 'ring-2 ring-navy-900 ring-offset-2'
                      : 'hover:ring-1 hover:ring-slate-300 hover:ring-offset-1'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-lg ${opt.bgClass} shadow-sm flex items-center justify-center`}
                  >
                    {field.value === opt.value && (
                      <span className={`text-lg ${opt.textClass}`}>✓</span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-700">{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        />
        {errors.color && <p className="text-xs text-red-500 mt-1">{errors.color.message}</p>}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className="flex items-center gap-2 px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 bg-navy-900 text-white rounded-lg hover:bg-navy-700 transition-colors font-semibold text-sm"
        >
          Next: View Quote
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
