'use client';

import { useState } from 'react';

type Preview = { to: string; subject: string; text: string };

export default function InquiryReceipt({ leadId }: { leadId: string }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  async function request(action: 'preview' | 'send') {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/naveo/inquiry-receipt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not complete the request.');
      if (action === 'preview') setPreview(data);
      else { setSent(true); setMessage('Acknowledgement sent.'); }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not complete the request.');
    } finally { setBusy(false); }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h2 className="text-sm font-semibold">NAVEO inquiry acknowledgement</h2>
      <p className="text-xs text-muted-foreground">For self-submitted Homes seller and Stays owner inquiries only. This is a one-time response to the inquiry, not a marketing campaign.</p>
      {!preview && <button type="button" disabled={busy} onClick={() => request('preview')} className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50">Preview acknowledgement</button>}
      {preview && (
        <div className="space-y-2 text-sm">
          <p>To: {preview.to}</p>
          <p>Subject: {preview.subject}</p>
          <p className="whitespace-pre-wrap rounded-lg bg-muted p-3">{preview.text}</p>
          <button type="button" disabled={busy || sent} onClick={() => request('send')} className="rounded-lg bg-primary px-3 py-2 text-primary-foreground disabled:opacity-50">{busy ? 'Sending…' : 'Send acknowledgement'}</button>
        </div>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}
