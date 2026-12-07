'use client';

import { useEffect, useState } from 'react';

type Contact = { id: string; email: string; name: string | null; marketing_status: string; created_at: string };

export default function NaveoAudiencesTab() {
  const [brand, setBrand] = useState<'homes' | 'stays'>('homes');
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setContacts(null);
    setError('');
    fetch(`/api/campaigns/naveo-audiences?brand=${brand}`, { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load contacts.');
        setContacts(data.contacts);
      })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Could not load contacts.'); });
    return () => controller.abort();
  }, [brand]);

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">NAVEO audiences</h2>
      <p className="text-sm text-muted-foreground">Separate Homes and Stays contacts. Marketing requests remain pending; this view cannot send or activate campaigns.</p>
      <label className="text-sm">Audience{' '}
        <select value={brand} onChange={e => setBrand(e.target.value === 'stays' ? 'stays' : 'homes')} className="rounded-lg border border-border bg-background px-3 py-2">
          <option value="homes">NAVEO Homes</option><option value="stays">NAVEO Stays</option>
        </select>
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!error && !contacts && <p className="text-sm">Loading contacts…</p>}
      {contacts && <div className="overflow-x-auto">
        <p className="mb-2 text-xs text-muted-foreground">Showing the most recent {contacts.length} contacts (maximum 100).</p>
        <table className="w-full text-left text-sm">
          <thead><tr><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Marketing status</th></tr></thead>
          <tbody>{contacts.map(c => <tr key={c.id} className="border-t border-border"><td className="p-2">{c.name || '—'}</td><td className="p-2">{c.email}</td><td className="p-2">{c.marketing_status.replaceAll('_', ' ')}</td></tr>)}</tbody>
        </table>
        {contacts.length === 0 && <p className="py-3 text-sm text-muted-foreground">No contacts yet.</p>}
      </div>}
    </section>
  );
}
