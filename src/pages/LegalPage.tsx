import { ArrowLeft, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';

type LegalPageType = 'terms' | 'privacy';

const updatedAt = 'April 28, 2026';

const content: Record<
  LegalPageType,
  {
    title: string;
    intro: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  terms: {
    title: 'Terms of Service',
    intro:
      'These terms cover the controlled DealFlow pilot for Karachi real estate agents. By using DealFlow, you agree to use it responsibly and keep your account information secure.',
    sections: [
      {
        heading: 'Pilot Access',
        body:
          'DealFlow is offered as a 14-day free trial followed by a PKR 1,499 monthly Solo subscription unless another written offer is agreed with you.',
      },
      {
        heading: 'Payments',
        body:
          'Early pilot payments are collected manually through approved local payment methods. Access may pause if payment is not received after the trial period.',
      },
      {
        heading: 'Your Data',
        body:
          'You are responsible for the client information you enter. DealFlow is intended for lead tracking, follow-ups, and deal management, not legal, financial, or tax advice.',
      },
      {
        heading: 'Acceptable Use',
        body:
          'Do not upload unlawful, abusive, or misleading information. Do not try to access another user account or another agent\'s lead data.',
      },
      {
        heading: 'Service Changes',
        body:
          'Because DealFlow is in an early controlled launch, features, pricing, and support processes may change. Existing paying users will be informed before material changes.',
      },
      {
        heading: 'Contact',
        body: 'For support or account questions, contact the DealFlow team through the WhatsApp or email channel used during onboarding.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro:
      'This policy explains how DealFlow handles account and lead information during the controlled pilot. The product is built to keep each agent\'s deal data private to that account.',
    sections: [
      {
        heading: 'Information We Store',
        body:
          'DealFlow stores your account email and the deal information you enter, including client names, phone numbers, budgets, areas, property types, notes, stages, and follow-up dates.',
      },
      {
        heading: 'How We Use Information',
        body:
          'We use this information to provide the CRM, show reminders, sync your pipeline, support your account, and improve the product for Karachi real estate workflows.',
      },
      {
        heading: 'Data Separation',
        body:
          'DealFlow uses Supabase authentication and row level security so each signed-in user should only access their own deals.',
      },
      {
        heading: 'Payments and Support',
        body:
          'During the pilot, payment confirmations may be handled manually through screenshots or transaction references. Support conversations may happen on WhatsApp or email.',
      },
      {
        heading: 'Data Removal',
        body:
          'You can request account or deal data removal through the onboarding support channel. Paid account records may be retained where needed for payment or support history.',
      },
      {
        heading: 'Contact',
        body: 'For privacy questions, contact the DealFlow team through the WhatsApp or email channel used during onboarding.',
      },
    ],
  },
};

export const LegalPage = ({ type }: { type: LegalPageType }) => {
  const page = content[type];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" className="mb-6 gap-2">
          <Link to="/login">
            <ArrowLeft className="h-4 w-4" />
            Back to DealFlow
          </Link>
        </Button>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">DealFlow CRM</p>
              <h1 className="text-2xl font-semibold text-slate-950">{page.title}</h1>
            </div>
          </div>

          <p className="text-sm leading-6 text-slate-600">{page.intro}</p>
          <p className="mt-3 text-xs text-slate-500">Last updated: {updatedAt}</p>

          <div className="mt-8 space-y-6">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-base font-semibold text-slate-900">{section.heading}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{section.body}</p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
};
