import { z } from 'zod';
import { BarChart3, CheckCircle2, Clock3, MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';

const authSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, signUp, user, loading } = useAuth();
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate('/pipeline', { replace: true });
    }
  }, [navigate, user]);

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);
    const parsed = authSchema.safeParse(form);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your input.');
      return;
    }

    try {
      if (tab === 'signin') {
        await signIn(parsed.data.email, parsed.data.password);
        navigate('/pipeline', { replace: true });
      } else {
        await signUp(parsed.data.email, parsed.data.password);
        setSuccess('Check your email to confirm your account. Your 14-day trial starts after sign-in.');
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to continue.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-3 py-1 text-xs font-semibold text-primary shadow-sm">
              <Clock3 className="h-3.5 w-3.5" />
              14-day free trial
            </div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <BarChart3 className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-slate-950">DealFlow</h1>
                <p className="text-sm text-slate-500">Karachi real estate pipeline CRM</p>
              </div>
            </div>
            <p className="max-w-xl text-xl font-semibold leading-8 text-slate-900 md:text-2xl">
              Track leads, follow up on time, and keep every serious client moving toward a closed deal.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
              Start free for 14 days. Continue on the Solo plan for PKR 1,499/month with WhatsApp onboarding support during the pilot.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <CheckCircle2 className="mb-3 h-5 w-5 text-green-600" />
              <div className="text-sm font-semibold text-slate-900">Full trial access</div>
              <div className="mt-1 text-xs leading-5 text-slate-500">No card needed during the controlled launch.</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <MessageCircle className="mb-3 h-5 w-5 text-blue-600" />
              <div className="text-sm font-semibold text-slate-900">WhatsApp-ready</div>
              <div className="mt-1 text-xs leading-5 text-slate-500">Call and message clients directly from each deal.</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <ShieldCheck className="mb-3 h-5 w-5 text-primary" />
              <div className="text-sm font-semibold text-slate-900">PKR 1,499/month</div>
              <div className="mt-1 text-xs leading-5 text-slate-500">Manual payment after your trial if it helps your workflow.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-card">
            <span className="font-semibold text-slate-900">Pilot promise:</span> your access pauses after 14 days unless you continue, but your entered leads stay safe for at least 30 days while you decide.
          </div>
        </section>

        <div className="w-full justify-self-center rounded-3xl border border-slate-200 bg-white p-6 shadow-card md:max-w-md md:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <BarChart3 className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-900">Start DealFlow</h2>
            <p className="mt-1 text-sm text-slate-500">Free trial, then PKR 1,499/month</p>
          </div>

          <Tabs value={tab} onValueChange={(value) => setTab(value as 'signin' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="space-y-4">
              {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
              {success ? <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div> : null}
              <div className="space-y-2">
                <Label htmlFor="email-signin">Email</Label>
                <Input id="email-signin" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="agent@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-signin">Password</Label>
                <Input id="password-signin" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} placeholder="Enter your password" />
              </div>
              <Button type="button" className="w-full gap-2" onClick={() => void handleSubmit()}>
                {loading && tab === 'signin' ? <Spinner className="h-4 w-4" /> : null}
                Sign In
              </Button>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4">
              {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
              {success ? <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div> : null}
              <div className="space-y-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input id="email-signup" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="agent@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input id="password-signup" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} placeholder="Create a password" />
              </div>
              <Button type="button" className="w-full gap-2" onClick={() => void handleSubmit()}>
                {loading && tab === 'signup' ? <Spinner className="h-4 w-4" /> : null}
                Create Account
              </Button>
              <p className="text-center text-xs leading-5 text-slate-500">
                By creating an account, you agree to the{' '}
                <Link className="font-medium text-primary hover:underline" to="/terms">
                  Terms
                </Link>{' '}
                and{' '}
                <Link className="font-medium text-primary hover:underline" to="/privacy">
                  Privacy Policy
                </Link>
                .
              </p>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-slate-500">
            <Link className="hover:text-primary hover:underline" to="/terms">
              Terms
            </Link>
            <span aria-hidden="true">/</span>
            <Link className="hover:text-primary hover:underline" to="/privacy">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
