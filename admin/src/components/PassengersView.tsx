import React, { useMemo, useState } from 'react';
import { Download, Phone, Search, ShieldBan, ShieldCheck } from 'lucide-react';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import { downloadCsv, formatAddisShortTime } from '../utils/format';

interface PassengersViewProps {
  db: SandboxDatabase;
}

export const PassengersView: React.FC<PassengersViewProps> = ({ db }) => {
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'BLOCKED' | 'ON_TRIP'>('ALL');
  const [search, setSearch] = useState('');
  const [blockTarget, setBlockTarget] = useState<{
    uid: string;
    name: string;
    currentlyBlocked: boolean;
  } | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const passengers = useMemo(
    () => db.profiles.filter((p) => p.role === 'PASSENGER'),
    [db.profiles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return passengers.filter((p) => {
      if (filter === 'ACTIVE' && p.status !== 'ACTIVE') return false;
      if (filter === 'BLOCKED' && p.status !== 'BLOCKED') return false;
      if (filter === 'ON_TRIP' && !p.active_ride_id) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [passengers, filter, search]);

  const handleExportCsv = () => {
    downloadCsv(
      `dilla-passengers-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Phone', 'Language', 'Status', 'Active Ride ID', 'Emergency Contacts', 'Joined'],
      filtered.map((p) => [
        p.name,
        p.phone,
        p.language === 'am' ? 'Amharic' : 'English',
        p.status,
        p.active_ride_id || '',
        (p.emergency_contacts || []).map((c) => `${c.name} (${c.phone})`).join('; '),
        p.created_at,
      ])
    );
  };

  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTarget) return;
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      await backend.blockUser({
        uid: blockTarget.uid,
        blocked: !blockTarget.currentlyBlocked,
        reason: blockReason,
      });
      setNoticeMsg(
        `${blockTarget.name} is now ${blockTarget.currentlyBlocked ? 'active' : 'blocked'}.`
      );
      setBlockTarget(null);
      setBlockReason('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update passenger account.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Passengers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Look up rider accounts, check emergency contacts, see active trips, and block or unblock accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {errorMsg && (
        <div className="px-4 py-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg">
          {errorMsg}
        </div>
      )}
      {noticeMsg && (
        <div className="px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg">
          {noticeMsg}
        </div>
      )}

      {blockTarget && (
        <form
          onSubmit={handleBlockSubmit}
          className="bg-white dark:bg-slate-900 border border-red-300 dark:border-red-800 rounded-xl p-5 space-y-3"
        >
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {blockTarget.currentlyBlocked ? 'Unblock Passenger' : 'Block Passenger'}:{' '}
            {blockTarget.name}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              required
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Write a short reason (recorded in audit log)"
              className="flex-1 min-w-52 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            />
            <button
              type="button"
              onClick={() => setBlockTarget(null)}
              className="px-4 py-2.5 text-sm text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg"
            >
              Confirm
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {([
              ['ALL', `All (${passengers.length})`],
              ['ON_TRIP', `On a Trip (${passengers.filter((p) => p.active_ride_id).length})`],
              ['ACTIVE', `Active (${passengers.filter((p) => p.status === 'ACTIVE').length})`],
              ['BLOCKED', `Blocked (${passengers.filter((p) => p.status === 'BLOCKED').length})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  filter === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or phone number"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Passenger</th>
                <th className="px-5 py-3.5">Language</th>
                <th className="px-5 py-3.5">Trip History</th>
                <th className="px-5 py-3.5">Emergency Contacts</th>
                <th className="px-5 py-3.5">Account</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500 dark:text-slate-400">
                    No passengers match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const totalRides = db.rides.filter((r) => r.passenger_id === p.id).length;
                  const isBlocked = p.status === 'BLOCKED';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</div>
                        <a
                          href={`tel:${p.phone}`}
                          className="text-xs font-mono text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{p.phone}</span>
                        </a>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                        {p.language === 'am' ? 'Amharic (AM)' : 'English (EN)'}
                      </td>
                      <td className="px-5 py-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                        <div>{totalRides} rides</div>
                        <div className="text-slate-400 mt-0.5">
                          {p.active_ride_id ? 'Active trip now' : `Joined ${formatAddisShortTime(p.created_at)}`}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                        {p.emergency_contacts && p.emergency_contacts.length > 0 ? (
                          <div className="space-y-0.5">
                            {p.emergency_contacts.map((ec, i) => (
                              <div key={i} className="font-mono">
                                {ec.name} · {ec.phone}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400">None saved</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 border rounded text-xs font-mono font-medium ${
                            isBlocked
                              ? 'text-red-700 bg-red-50 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                              : 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setBlockTarget({
                              uid: p.id,
                              name: p.name,
                              currentlyBlocked: isBlocked,
                            })
                          }
                          className={`px-3 py-1.5 text-xs font-medium border rounded-md whitespace-nowrap inline-flex items-center gap-1.5 ${
                            isBlocked
                              ? 'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50'
                              : 'text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40'
                          }`}
                        >
                          {isBlocked ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Unblock</span>
                            </>
                          ) : (
                            <>
                              <ShieldBan className="w-3.5 h-3.5" />
                              <span>Block</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
