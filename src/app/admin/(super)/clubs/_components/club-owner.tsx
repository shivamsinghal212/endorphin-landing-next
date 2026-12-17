'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, UserCheck } from 'lucide-react';
import { useAdminToken } from '@/lib/use-admin-token';
import {
  assignClubOwner,
  listClubOwners,
  sendClubEmail,
  AdminApiError,
  type ClubOwner as Owner,
} from '@/lib/admin-api';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-jet/10 font-body text-sm text-jet placeholder:text-jet/30 focus:outline-none focus:border-signal/30 transition-colors';

const errMsg = (e: unknown) => {
  if (e instanceof AdminApiError) {
    try {
      return JSON.parse(e.message).detail ?? e.message;
    } catch {
      return `${e.status} — ${e.message}`;
    }
  }
  return e instanceof Error ? e.message : 'Something went wrong.';
};

/** Make an existing Endorfin user an owner of this club (what approving a
 *  claim does), optionally sending the "Club onboarded" email. */
export function ClubOwner({ slug }: { slug: string }) {
  const token = useAdminToken();
  const [owners, setOwners] = useState<Owner[] | null>(null);
  const [email, setEmail] = useState('');
  const [sendWelcome, setSendWelcome] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    listClubOwners(token, slug)
      .then((r) => setOwners(r.owners))
      .catch((e) => setStatus({ tone: 'err', msg: errMsg(e) }));
  }, [token, slug]);

  const handleAssign = async () => {
    const to = email.trim();
    if (!token || !to) return;
    if (!window.confirm(`Make ${to} an owner of this club?`)) return;
    setBusy(true);
    setStatus(null);
    try {
      setOwners((await assignClubOwner(token, slug, to)).owners);
      let msg = `${to} is now an owner.`;
      if (sendWelcome) {
        try {
          await sendClubEmail(token, slug, 'club_onboarded', to);
          msg += ' Onboarded email sent.';
        } catch (e) {
          msg += ` Email failed: ${errMsg(e)}`;
        }
      }
      setStatus({ tone: 'ok', msg });
      setEmail('');
    } catch (e) {
      setStatus({ tone: 'err', msg: errMsg(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {owners === null ? (
        <p className="font-body text-xs text-jet/40">Loading owners…</p>
      ) : owners.length === 0 ? (
        <p className="font-body text-xs text-jet/50">No owner yet. This club is unclaimed.</p>
      ) : (
        <ul className="space-y-1">
          {owners.map((o) => (
            <li key={o.id} className="font-body text-sm text-jet">
              {o.name} <span className="text-jet/50">· {o.email}</span>
            </li>
          ))}
        </ul>
      )}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="their Endorfin account email"
        className={inputCls}
      />
      <label className="flex items-center gap-2 font-body text-xs text-jet/70 cursor-pointer">
        <input type="checkbox" checked={sendWelcome} onChange={(e) => setSendWelcome(e.target.checked)} />
        Also send the “Club onboarded” email
      </label>
      <button
        type="button"
        onClick={handleAssign}
        disabled={!email.includes('@') || busy}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-jet text-bone text-sm font-body font-medium hover:bg-jet/90 disabled:opacity-50 transition-colors cursor-pointer"
      >
        {busy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
        Assign owner
      </button>
      {status && (
        <p className={`font-body text-xs ${status.tone === 'ok' ? 'text-green-700' : 'text-red-700'}`}>
          {status.msg}
        </p>
      )}
    </div>
  );
}
