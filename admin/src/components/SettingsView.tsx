import React, { useEffect, useState } from 'react';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import { formatAddisShortTime } from '../utils/format';

interface SettingsViewProps {
  db: SandboxDatabase;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ db }) => {
  const [offerTimeout, setOfferTimeout] = useState(String(db.settings.offer_timeout_seconds));
  const [searchTimeout, setSearchTimeout] = useState(String(db.settings.search_timeout_seconds));
  const [maxPickupDist, setMaxPickupDist] = useState(String(db.settings.max_pickup_distance_meters));
  const [staleLocationSec, setStaleLocationSec] = useState(String(db.settings.stale_location_seconds));
  const [moveThreshold, setMoveThreshold] = useState(String(db.settings.move_threshold_meters));
  const [stalledHours, setStalledHours] = useState(String(db.settings.stalled_ride_hours));
  const [sosHoldSec, setSosHoldSec] = useState(String(db.settings.sos_hold_seconds));
  const [sosEscSec, setSosEscSec] = useState(String(db.settings.sos_escalation_seconds));
  const [longStopMin, setLongStopMin] = useState(String(db.settings.long_stop_minutes));
  const [disconnectMin, setDisconnectMin] = useState(String(db.settings.disconnect_alert_minutes));
  const [opsInput, setOpsInput] = useState(db.settings.ops_phone_numbers.join(', '));

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  useEffect(() => {
    setOpsInput(db.settings.ops_phone_numbers.join(', '));
  }, [db.settings.ops_phone_numbers]);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);
    const opsList = opsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await backend.updateSettings({
        offer_timeout_seconds: Number(offerTimeout),
        search_timeout_seconds: Number(searchTimeout),
        max_pickup_distance_meters: Number(maxPickupDist),
        stale_location_seconds: Number(staleLocationSec),
        move_threshold_meters: Number(moveThreshold),
        stalled_ride_hours: Number(stalledHours),
        sos_hold_seconds: Number(sosHoldSec),
        sos_escalation_seconds: Number(sosEscSec),
        long_stop_minutes: Number(longStopMin),
        disconnect_alert_minutes: Number(disconnectMin),
        ops_phone_numbers: opsList,
      });
      setNoticeMsg('All dispatch, GPS tracking, and safety alert settings have been saved.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            System Settings &amp; Safety Timers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organized controls for ride matching, GPS tracking, emergency SOS timers, and shift phones.
          </p>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 rounded-lg whitespace-nowrap"
        >
          Save All Settings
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Dispatch & Matching */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              1. Dispatch &amp; Matching
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              How rides find and offer trips to nearby drivers.
            </p>
          </div>
          {[
            ['Offer timeout (seconds)', 'How long a driver has to accept one ride offer', offerTimeout, setOfferTimeout],
            ['Search timeout (seconds)', 'Total wait before marking ride as No Driver Found', searchTimeout, setSearchTimeout],
            ['Max pickup radius (meters)', 'Maximum distance between passenger and available driver', maxPickupDist, setMaxPickupDist],
          ].map(([label, hint, val, setter]) => (
            <div key={String(label)}>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {String(label)}
              </label>
              <input
                type="number"
                value={String(val)}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                className="w-full px-3.5 py-2 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{String(hint)}</div>
            </div>
          ))}
        </div>

        {/* Card 2: GPS & Trip Monitoring */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              2. GPS &amp; Trip Health
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Controls location freshness and stalled ride detection.
            </p>
          </div>
          {[
            ['Stale GPS timeout (seconds)', 'Seconds before a driver location fix is treated as stale', staleLocationSec, setStaleLocationSec],
            ['Move threshold (meters)', 'Minimum distance moved before sending a GPS update', moveThreshold, setMoveThreshold],
            ['Stalled trip threshold (hours)', 'Hours before an unfinished ride is flagged for admin closure', stalledHours, setStalledHours],
          ].map(([label, hint, val, setter]) => (
            <div key={String(label)}>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {String(label)}
              </label>
              <input
                type="number"
                value={String(val)}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                className="w-full px-3.5 py-2 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{String(hint)}</div>
            </div>
          ))}
        </div>

        {/* Card 3: SOS Safety & Ops Phones */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              3. SOS &amp; Safety Alerts
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Emergency button hold timers, stop alerts, and on-duty SMS phones.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['SOS hold (s)', 'Hold time to trigger', sosHoldSec, setSosHoldSec],
              ['SOS escalation (s)', 'Backup SMS wait', sosEscSec, setSosEscSec],
              ['Long stop (min)', 'Stopped trip alert', longStopMin, setLongStopMin],
              ['Disconnect (min)', 'Offline rider alert', disconnectMin, setDisconnectMin],
            ].map(([label, hint, val, setter]) => (
              <div key={String(label)}>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {String(label)}
                </label>
                <input
                  type="number"
                  value={String(val)}
                  onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{String(hint)}</div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              On-Duty Operations Shift Phones (comma separated)
            </label>
            <input
              type="text"
              value={opsInput}
              onChange={(e) => setOpsInput(e.target.value)}
              placeholder="+251911000001, +251911000002"
              className="w-full px-3.5 py-2 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            />
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Primary dispatcher SMS number first; backup numbers receive escalated SOS alerts.
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
        Last updated: {formatAddisShortTime(db.settings.updated_at)}
      </div>
    </form>
  );
};
