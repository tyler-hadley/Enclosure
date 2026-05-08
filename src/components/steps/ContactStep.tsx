'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactSchema } from '@/lib/schemas';
import { useQuote } from '@/context/QuoteContext';
import FormField, { inputClass } from '@/components/ui/FormField';
import type { ContactData } from '@/lib/types';
import { ArrowRight } from 'lucide-react';

export default function ContactStep() {
  const { setContactData, setCurrentStep, contactData } = useQuote();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: contactData ?? {},
  });

  function onSubmit(data: ContactData) {
    setContactData(data);
    setCurrentStep(2);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy-900">Contact Information</h2>
        <p className="text-slate-500 text-sm mt-1">
          Tell us about yourself so we can prepare your quote.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="First Name" required error={errors.firstName?.message}>
          <input className={inputClass} {...register('firstName')} placeholder="John" />
        </FormField>
        <FormField label="Last Name" required error={errors.lastName?.message}>
          <input className={inputClass} {...register('lastName')} placeholder="Smith" />
        </FormField>
      </div>

      <FormField label="Company Name" required error={errors.companyName?.message}>
        <input className={inputClass} {...register('companyName')} placeholder="Acme Industrial" />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Email Address" required error={errors.email?.message}>
          <input
            type="email"
            className={inputClass}
            {...register('email')}
            placeholder="john@acme.com"
          />
        </FormField>
        <FormField label="Phone Number" required error={errors.phone?.message}>
          <input
            type="tel"
            className={inputClass}
            {...register('phone')}
            placeholder="(555) 123-4567"
          />
        </FormField>
      </div>

      <FormField label="Address" error={errors.address?.message}>
        <input
          className={inputClass}
          {...register('address')}
          placeholder="123 Main St, City, State (optional)"
        />
      </FormField>

      <FormField
        label="Vendor / Sales Rep"
        error={errors.vendorRep?.message}
        hint="Name of your DDS sales representative, if known"
      >
        <input
          className={inputClass}
          {...register('vendorRep')}
          placeholder="Optional"
        />
      </FormField>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 bg-navy-900 text-white rounded-lg hover:bg-navy-700 transition-colors font-semibold text-sm"
        >
          Next: Enclosure Configuration
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
