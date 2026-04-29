# DealFlow Controlled Launch Playbook

Use this for the first 2-3 paid clients. The goal is not scale yet. The goal is proof that warm Karachi agents will enter real leads, return after a few days, and pay PKR 1,499/month after a 14-day trial.

## Launch Offer

- Offer: 14-day full-access free trial.
- Paid plan: Solo at PKR 1,499/month.
- Payment: manual JazzCash, easypaisa, or bank transfer during the pilot.
- Support promise: WhatsApp onboarding and setup help.
- Data promise: access pauses after the trial if unpaid, but entered leads stay safe for at least 30 days.

## Readiness Checklist

- Run `npm.cmd run lint`.
- Run `npx.cmd tsc --noEmit`.
- Run `npm.cmd run build`.
- Run `npm.cmd audit --omit=dev --audit-level=high`.
- Confirm Supabase Auth production URL and allowed redirect URLs match the live domain.
- Confirm Supabase email confirmation is working with a real test email.
- Confirm two test users cannot see each other's deals.
- Confirm the login page shows the 14-day trial and PKR 1,499/month offer.
- Confirm `/terms` and `/privacy` load publicly.

## Outreach Targets

Build a list of 30 warm targets before sending messages.

Priority order:

1. Agents you personally know.
2. Agents referred by family or friends.
3. Small office owners who manage 2-5 agents.
4. Active WhatsApp property group members who already discuss leads.
5. DHA, Clifton, Gulshan, Bahria Town, and Scheme 33 agents.

## WhatsApp Scripts

Initial message:

```text
Salam [Name], I built DealFlow, a simple mobile CRM for Karachi property agents. It saves every lead, reminds you who to follow up, and opens WhatsApp/call in one tap. I am giving 14 days free to a few agents before the public launch. Can I set it up for you in 5 minutes?
```

If they ask price:

```text
It is free for 14 days. After that it is PKR 1,499/month. If it does not help you follow up better, no need to continue.
```

If they say they already use a diary or WhatsApp:

```text
That is exactly why I made it. You can keep using WhatsApp, but DealFlow gives you one place to remember who needs follow-up today, who is visiting, who is negotiating, and who closed.
```

Demo close:

```text
Open the app now and add one real lead. If you cannot add your first lead in 2 minutes, I will set everything up for you myself.
```

Day 7 check-in:

```text
Salam [Name], quick check: did DealFlow remind you about any lead you might have forgotten this week?
```

Day 10 payment nudge:

```text
Your trial has a few days left. You already have your leads and follow-ups inside DealFlow. To continue after the trial, the Solo plan is PKR 1,499/month and I will keep supporting you on WhatsApp.
```

Day 14 close:

```text
Your 14-day DealFlow trial ends today. If you want to keep access active, send PKR 1,499 by JazzCash/easypaisa/bank transfer and share the screenshot here. I will confirm your account manually.
```

## Demo Flow

Keep the demo under 8 minutes.

1. Ask how they currently track leads.
2. Ask how many leads they lose each month from missed follow-up.
3. Calculate one missed deal's commission in rupees.
4. Ask them to enter one real lead.
5. Add a follow-up date for tomorrow.
6. Move a sample deal from New Lead to Visit Scheduled.
7. Open WhatsApp from the deal card.
8. End by saying the trial is only useful if they enter real leads today.

## First-Win Protocol

Every trial user must get one win in the first 7 days.

- Day 0: create account, add first real lead, schedule tomorrow follow-up.
- Day 1: check that they added at least 3 leads.
- Day 3: ask if they used the follow-up screen.
- Day 7: identify one saved follow-up or one deal moved forward.
- Day 10: ask for payment commitment.
- Day 14: close payment or mark as not ready.

## Manual Payment Process

1. Send payment number or bank details only after the trial user agrees to continue.
2. Ask for screenshot or transaction reference.
3. Record payment status in `docs/first_clients_tracker.csv`.
4. Reply with confirmation and next renewal date.
5. Set a manual reminder 3 days before the next renewal.

Confirmation message:

```text
Payment received. Your DealFlow Solo plan is active until [date]. I will keep supporting you here on WhatsApp. Please keep adding every new lead so the follow-up reminders can do their job.
```

## Weekly Success Metrics

- Outreach sent: target 30.
- Demo calls/visits booked: target 8.
- Trial accounts created: target 5.
- Trial users with 5+ real leads: target 4.
- Paid clients: target 2-3.
- Trial-to-paid conversion: target 40%+ for the warm pilot.

## Do Not Do Yet

- Do not build full payment automation before the first 2-3 payments.
- Do not sell Agency features that are not built.
- Do not promise automatic WhatsApp reminders; the current product opens WhatsApp manually.
- Do not run broad ads until at least 2 paying agents can explain why they paid.
