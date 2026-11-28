import React, { useMemo, useState } from 'react';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import { formatAddisShortTime, formatBirr } from '../utils/format';

interface FaresViewProps {
  db: SandboxDatabase;
}

export const FaresView: React.FC<FaresViewProps> = ({ db }) => {
  const activeFare =
    db.fare_configs.find((f) => f.version === db.settings.active_fare_config_version) ||
    db.fare_configs[0];

  // Let operators type natural Birr values; convert cleanly to integer santim on submit
  const [baseFareBirr, setBaseFareBirr] = useState(String(activeFare.base_fare_santim / 100));
  const [pricePerKmBirr, setPricePerKmBirr] = useState(
    String(activeFare.price_per_km_santim / 100)
  );
  const [minFareBirr, setMinFareBirr] = useState(String(activeFare.minimum_fare_santim / 100));
  const [noShowWaitSec, setNoShowWaitSec] = useState(String(activeFare.no_show_wait_seconds));
  const [commissionPct, setCommissionPct] = useState(String(activeFare.commission_percent));
  const [confirmFareStep, setConfirmFareStep] = useState(false);
  const [overrideLowMin, setOverrideLowMin] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const fareSampleRows = useMemo(() => {
    const baseSantim = Math.max(0, Math.round((Number(baseFareBirr) || 0) * 100));
    const perKmSantim = Math.max(0, Math.round((Number(pricePerKmBirr) || 0) * 100));
    const minSantim = Math.max(0, Math.round((Number(minFareBirr) || 0) * 100));
    const commPct = Math.max(0, Math.min(100, Number(commissionPct) || 0));

    return [1.5, 3, 5, 8].map((km) => {
      const raw = baseSantim + km * perKmSantim;
      const clamped = Math.max(minSantim, raw);
      const fareSantim = Math.ceil(clamped / 100) * 100;
      const commSantim = Math.round((fareSantim * commPct) / 100);
      return {
        km,
        fareSantim,
        commSantim,
        driverTakeSantim: fareSantim - commSantim,
      };
    });
  }, [baseFareBirr, pricePerKmBirr, minFareBirr, commissionPct]);

  const handleCreateFareVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await backend.updateFareConfig({
        base_fare_santim: Math.round(Number(baseFareBirr) * 100),
        price_per_km_santim: Math.round(Number(pricePerKmBirr) * 100),
        minimum_fare_santim: Math.round(Number(minFareBirr) * 100),
        no_show_wait_seconds: Math.round(Number(noShowWaitSec)),
        commission_percent: Number(commissionPct),
        confirm: confirmFareStep,
        override_validation: overrideLowMin,
      });
      setNoticeMsg(`Published new pricing rule v${res.version}. New trip quotes now use these rates.`);
      setConfirmFareStep(false);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Fare update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Fares &amp; Pricing Rules
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Set rider prices in Birr and commission percentage. Ongoing trips keep their quoted price while new rides use the latest version.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fare Editor Card */}
        <form
          onSubmit={handleCreateFareVersion}
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Edit Ride Rates
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Currently active pricing: <span className="font-mono font-semibold">Version v{db.settings.active_fare_config_version}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Starting Base Fare (Birr)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={baseFareBirr}
                onChange={(e) => setBaseFareBirr(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {Math.round(Number(baseFareBirr || 0) * 100)} santim
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Price per Kilometer (Birr)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={pricePerKmBirr}
                onChange={(e) => setPricePerKmBirr(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {Math.round(Number(pricePerKmBirr || 0) * 100)} santim / km
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Minimum Trip Fare (Birr)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={minFareBirr}
                onChange={(e) => setMinFareBirr(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {Math.round(Number(minFareBirr || 0) * 100)} santim floor
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Platform Commission (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={commissionPct}
                onChange={(e) => setCommissionPct(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Share collected weekly
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                No-Show Wait Time (sec)
              </label>
              <input
                type="number"
                min="30"
                value={noShowWaitSec}
                onChange={(e) => setNoShowWaitSec(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Before driver can cancel no-show
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
            <label className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={confirmFareStep}
                onChange={(e) => setConfirmFareStep(e.target.checked)}
              />
              <span>Confirm publishing these new rates for upcoming rides</span>
            </label>
            {Number(minFareBirr) < 20 && (
              <label className="flex items-center gap-2.5 text-amber-700 dark:text-amber-300">
                <input
                  type="checkbox"
                  checked={overrideLowMin}
                  onChange={(e) => setOverrideLowMin(e.target.checked)}
                />
                <span>Allow minimum fare below 20 birr safety guard</span>
              </label>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 rounded-lg whitespace-nowrap"
            >
              Publish New Rates
            </button>
          </div>
        </form>

        {/* Live Price Preview & History */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Sample Trip Price Preview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                How much passengers will pay using your draft rates above (rounded up to whole birr).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
              {fareSampleRows.map((row) => (
                <div
                  key={row.km}
                  className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-1"
                >
                  <div className="text-slate-500 dark:text-slate-400">{row.km} km trip</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {formatBirr(row.fareSantim)}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Driver: {formatBirr(row.driverTakeSantim)} · Fee: {formatBirr(row.commSantim)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Pricing Version History
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {db.fare_configs.map((fc) => (
                <div
                  key={fc.version}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono tabular-nums"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    v{fc.version}{' '}
                    {fc.version === db.settings.active_fare_config_version ? '(ACTIVE)' : ''}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    Base {formatBirr(fc.base_fare_santim)} · {formatBirr(fc.price_per_km_santim)}/km · Min{' '}
                    {formatBirr(fc.minimum_fare_santim)} · {fc.commission_percent}%
                  </span>
                  <span className="text-slate-400">{formatAddisShortTime(fc.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
