import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Phone, Search } from 'lucide-react';
import type { DisputeOutcome } from '../contract/types';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import {
  downloadCsv,
  formatAddisShortTime,
  formatAddisTime,
  formatBirr,
} from '../utils/format';

interface PaymentsDisputesViewProps {
  db: SandboxDatabase;
}

export const PaymentsDisputesView: React.FC<PaymentsDisputesViewProps> = ({ db }) => {
  const [disputeFilter, setDisputeFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<DisputeOutcome>('FULL_FARE_CONFIRMED');
  const [reducedFareBirr, setReducedFareBirr] = useState('50');
  const [disputeNote, setDisputeNote] = useState('');

  const [paymentSearch, setPaymentSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const filteredDisputes = useMemo(() => {
    return db.disputes.filter((d) => disputeFilter === 'ALL' || d.status === disputeFilter);
  }, [db.disputes, disputeFilter]);

  const activeDispute = useMemo(() => {
    if (selectedDisputeId) {
      const found = filteredDisputes.find((d) => d.id === selectedDisputeId);
      if (found) return found;
    }
    return filteredDisputes.find((d) => d.status === 'OPEN') || filteredDisputes[0] || null;
  }, [filteredDisputes, selectedDisputeId]);

  const filteredPayments = useMemo(() => {
    const q = paymentSearch.trim().toLowerCase();
    if (!q) return db.payments;
    return db.payments.filter(
      (p) =>
        p.ride_id.toLowerCase().includes(q) ||
        p.week_id.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [db.payments, paymentSearch]);

  const openDisputesCount = db.disputes.filter((d) => d.status === 'OPEN').length;
  const totalCollectedSantim = db.payments
    .filter((p) => p.status === 'PAID')
    .reduce((acc, p) => acc + p.confirmed_fare_santim, 0);

  const handleExportPaymentsCsv = () => {
    downloadCsv(
      `dilla-payments-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Ride ID', 'Week ID', 'Quoted (santim)', 'Confirmed (santim)', 'Commission (%)', 'Commission (santim)', 'Status', 'Updated'],
      filteredPayments.map((p) => [
        p.ride_id,
        p.week_id,
        p.fare_santim,
        p.confirmed_fare_santim,
        p.commission_percent,
        p.commission_santim,
        p.status,
        p.updated_at,
      ])
    );
  };

  const handleResolveDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDispute) return;
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const confirmedSantim =
        outcome === 'REDUCED_FARE_CONFIRMED'
          ? Math.round(Number(reducedFareBirr) * 100)
          : undefined;
      await backend.resolveDispute({
        dispute_id: activeDispute.id,
        outcome,
        confirmed_fare_santim: confirmedSantim,
        admin_note: disputeNote,
      });
      setNoticeMsg('Dispute resolved. Payment ledger and weekly driver commission updated.');
      setDisputeNote('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to resolve dispute.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Payments &amp; Fare Disputes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Resolve cash payment disagreements by phone and inspect trip cash receipts.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm font-mono tabular-nums">
          <span className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            Open Disputes: {openDisputesCount}
          </span>
          <span className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            Confirmed Cash: {formatBirr(totalCollectedSantim)}
          </span>
        </div>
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

      {/* Dispute Mediation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Dispute Queue
            </h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              {(['ALL', 'OPEN', 'RESOLVED'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDisputeFilter(tab)}
                  className={`px-2.5 py-1 rounded font-medium ${
                    disputeFilter === tab
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab === 'OPEN' ? `Open (${openDisputesCount})` : 'Resolved'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
            {filteredDisputes.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No fare disputes in this filter.
              </div>
            ) : (
              filteredDisputes.map((d) => {
                const selected = activeDispute?.id === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDisputeId(d.id)}
                    className={`w-full px-5 py-4 text-left transition-colors ${
                      selected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold inline-flex items-center gap-1.5 ${
                          d.status === 'OPEN'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {d.status === 'OPEN' ? (
                          <AlertCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>
                          {d.status === 'OPEN' ? 'Needs Mediation' : 'Resolved'} ·{' '}
                          {d.type === 'DRIVER_DIFFERENCE' ? 'Driver Cash Mismatch' : 'Passenger Complaint'}
                        </span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatAddisShortTime(d.created_at)}
                      </span>
                    </div>
                    <div className="text-sm text-slate-800 dark:text-slate-200 mt-1.5">
                      {d.reason}
                    </div>
                    {d.reported_received_santim !== null && (
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                        Driver reported received: {formatBirr(d.reported_received_santim)}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          {!activeDispute ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Select a dispute on the left to contact the rider and driver and record your decision.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Trip {activeDispute.ride_id.slice(0, 8)} · Raised by {activeDispute.raised_by}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {activeDispute.reason}
                </h3>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Step 1 · Call Both Parties
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <a
                    href={`tel:${activeDispute.passenger_phone}`}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-400 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Call Passenger</div>
                      <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                        {activeDispute.passenger_phone}
                      </div>
                    </div>
                    <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </a>
                  <a
                    href={`tel:${activeDispute.driver_phone}`}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-400 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Call Driver</div>
                      <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                        {activeDispute.driver_phone}
                      </div>
                    </div>
                    <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </a>
                </div>
              </div>

              {activeDispute.status === 'OPEN' ? (
                <form onSubmit={handleResolveDispute} className="space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step 2 · Record Fair Resolution
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Decision Outcome
                      </label>
                      <select
                        value={outcome}
                        onChange={(e) => setOutcome(e.target.value as DisputeOutcome)}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      >
                        <option value="FULL_FARE_CONFIRMED">Confirm Full Quoted Fare</option>
                        <option value="REDUCED_FARE_CONFIRMED">Confirm Reduced Fare Amount</option>
                        <option value="DRIVER_AT_FAULT">Driver at Fault</option>
                      </select>
                    </div>
                    {outcome === 'REDUCED_FARE_CONFIRMED' && (
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Agreed Fare (Birr)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={reducedFareBirr}
                          onChange={(e) => setReducedFareBirr(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Resolution Note (Required)
                    </label>
                    <input
                      type="text"
                      required
                      value={disputeNote}
                      onChange={(e) => setDisputeNote(e.target.value)}
                      placeholder="Summarize what both parties agreed on"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 rounded-lg whitespace-nowrap"
                    >
                      Save &amp; Resolve Dispute
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm space-y-1.5">
                  <div>
                    Outcome: <span className="font-mono font-semibold">{activeDispute.outcome}</span> · Final Fare:{' '}
                    <span className="font-mono font-semibold">
                      {formatBirr(activeDispute.confirmed_fare_santim)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Note: {activeDispute.admin_note} · {formatAddisTime(activeDispute.resolved_at)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cash Payments Ledger */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Cash Payments Ledger
            </h2>
            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
              {filteredPayments.length} payment records
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={paymentSearch}
                onChange={(e) => setPaymentSearch(e.target.value)}
                placeholder="Filter ride ID, week, status"
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
            </div>
            <button
              type="button"
              onClick={handleExportPaymentsCsv}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Trip / Week</th>
                <th className="px-5 py-3.5">Quoted -&gt; Confirmed</th>
                <th className="px-5 py-3.5">Platform Commission</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.ride_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono">
                      <div className="text-slate-900 dark:text-slate-100">{p.ride_id.slice(0, 8)}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.week_id}</div>
                    </td>
                    <td className="px-5 py-4 font-mono tabular-nums">
                      <div className="text-slate-900 dark:text-slate-100">
                        {formatBirr(p.fare_santim)} -&gt; {formatBirr(p.confirmed_fare_santim)}
                      </div>
                      {p.difference && (
                        <div className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                          Reported: {formatBirr(p.difference.reported_received_santim)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatBirr(p.commission_santim)} ({p.commission_percent}%)
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {p.status === 'PAID'
                        ? 'Paid'
                        : p.status === 'DISPUTED'
                          ? 'Disputed'
                          : 'Waiting Driver Confirmation'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
