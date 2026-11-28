import React, { useEffect, useMemo, useState } from 'react';
import { Download, Search, X, XCircle } from 'lucide-react';
import type { RideStatus } from '../contract/types';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import { downloadCsv, formatAddisShortTime, formatBirr } from '../utils/format';

interface RidesViewProps {
  db: SandboxDatabase;
  initialSearch?: string;
  onConsumeInitialSearch?: () => void;
}

const ACTIVE_STATUSES: RideStatus[] = [
  'REQUESTED',
  'SEARCHING',
  'DRIVER_ACCEPTED',
  'ARRIVED_AT_PICKUP',
  'IN_PROGRESS',
];

function friendlyRideStatus(status: RideStatus): string {
  switch (status) {
    case 'REQUESTED':
      return 'Requested';
    case 'SEARCHING':
      return 'Finding Driver';
    case 'DRIVER_ACCEPTED':
      return 'Driver En Route';
    case 'ARRIVED_AT_PICKUP':
      return 'At Pickup';
    case 'IN_PROGRESS':
      return 'On Trip';
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELLED':
      return 'Cancelled';
    case 'NO_DRIVER_FOUND':
      return 'No Driver Found';
    case 'EXPIRED':
      return 'Expired';
  }
}

export const RidesView: React.FC<RidesViewProps> = ({
  db,
  initialSearch,
  onConsumeInitialSearch,
}) => {
  const [rideFilter, setRideFilter] = useState<'ALL' | 'ACTIVE' | 'STALLED' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [search, setSearch] = useState(initialSearch || '');
  const [selectedRideId, setSelectedRideId] = useState<string | null>(initialSearch || null);
  const [closingRideId, setClosingRideId] = useState<string | null>(null);
  const [closeNote, setCloseNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setSelectedRideId(initialSearch);
      setRideFilter('ALL');
      onConsumeInitialSearch?.();
    }
  }, [initialSearch, onConsumeInitialSearch]);

  const filteredRides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.rides.filter((r) => {
      if (rideFilter === 'ACTIVE' && !ACTIVE_STATUSES.includes(r.status)) return false;
      if (rideFilter === 'STALLED' && !r.stalled) return false;
      if (rideFilter === 'COMPLETED' && r.status !== 'COMPLETED') return false;
      if (
        rideFilter === 'CANCELLED' &&
        !['CANCELLED', 'NO_DRIVER_FOUND', 'EXPIRED'].includes(r.status)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.pickup_address.toLowerCase().includes(q) ||
        r.destination_address.toLowerCase().includes(q) ||
        (r.driver_snapshot?.name || '').toLowerCase().includes(q) ||
        (r.passenger_snapshot?.name || '').toLowerCase().includes(q)
      );
    });
  }, [db.rides, rideFilter, search]);

  const selectedRide = useMemo(() => {
    if (!selectedRideId) return null;
    return db.rides.find((r) => r.id === selectedRideId) || null;
  }, [db.rides, selectedRideId]);

  const stalledCount = db.rides.filter((r) => r.stalled).length;
  const activeCount = db.rides.filter((r) => ACTIVE_STATUSES.includes(r.status)).length;

  const handleExportRidesCsv = () => {
    downloadCsv(
      `dilla-rides-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Ride ID', 'Status', 'Stalled', 'Pickup', 'Destination', 'Passenger', 'Driver', 'Distance (m)', 'Fare (santim)', 'Fare Version', 'Created'],
      filteredRides.map((r) => [
        r.id,
        r.status,
        r.stalled,
        r.pickup_address,
        r.destination_address,
        r.passenger_snapshot?.name || r.passenger_id,
        r.driver_snapshot?.name || '',
        r.distance_meters,
        r.fare_santim,
        r.fare_config_version,
        r.created_at,
      ])
    );
  };

  const handleCloseStalled = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closingRideId) return;
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      await backend.closeStalledRide({ ride_id: closingRideId, note: closeNote });
      setNoticeMsg(`Trip ${closingRideId.slice(0, 8)} closed cleanly and driver unlocked.`);
      setClosingRideId(null);
      setCloseNote('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to close stalled trip.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Trips &amp; Stalled Queue
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Click any trip to see full pickup, arrival, and completion times or close trips stalled over{' '}
            {db.settings.stalled_ride_hours} hours.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportRidesCsv}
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

      {selectedRide && (() => {
        const pinRec = db.ride_pins.find((p) => p.ride_id === selectedRide.id);
        return (
          <div className="bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Trip {selectedRide.id.slice(0, 8)} · {friendlyRideStatus(selectedRide.status)}
                  {selectedRide.stalled ? ' · STALLED' : ''}
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRide.pickup_address} -&gt; {selectedRide.destination_address}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedRideId(null);
                  if (search === selectedRide.id) setSearch('');
                }}
                aria-label="Close trip inspector"
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono tabular-nums border-t border-slate-200 dark:border-slate-800 pt-3.5">
              <div>
                <div className="text-slate-500 dark:text-slate-400">Requested</div>
                <div className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAddisShortTime(selectedRide.created_at)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Driver Accepted</div>
                <div className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAddisShortTime(selectedRide.accepted_at)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Arrived at Pickup</div>
                <div className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAddisShortTime(selectedRide.arrived_at)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Trip Started</div>
                <div className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAddisShortTime(selectedRide.started_at)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">
                  {selectedRide.cancelled_at ? `Cancelled (${selectedRide.cancelled_by})` : 'Completed'}
                </div>
                <div className="text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAddisShortTime(selectedRide.completed_at || selectedRide.cancelled_at)}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex flex-wrap items-center gap-4 font-mono text-slate-600 dark:text-slate-300">
                <span>
                  Fare: {formatBirr(selectedRide.fare_santim)} ({(selectedRide.distance_meters / 1000).toFixed(2)} km)
                </span>
                {pinRec && (
                  <span>
                    PIN errors: {pinRec.failed_attempts}/{db.settings.max_pin_attempts}
                  </span>
                )}
                {selectedRide.contact && (
                  <>
                    <a
                      href={`tel:${selectedRide.contact.passenger_phone}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Passenger: {selectedRide.contact.passenger_phone}
                    </a>
                    <a
                      href={`tel:${selectedRide.contact.driver_phone}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Driver: {selectedRide.contact.driver_phone}
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {([
              ['ALL', `All (${db.rides.length})`],
              ['ACTIVE', `Active (${activeCount})`],
              ['STALLED', `Stalled (${stalledCount})`],
              ['COMPLETED', 'Completed'],
              ['CANCELLED', 'Cancelled'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRideFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  rideFilter === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search passenger, driver, place, or trip ID"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {closingRideId && (
          <form
            onSubmit={handleCloseStalled}
            className="px-5 py-3.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900 flex flex-wrap items-center gap-3"
          >
            <span className="text-sm font-semibold text-amber-900 dark:text-amber-200 whitespace-nowrap">
              Close stalled trip {closingRideId.slice(0, 8)}:
            </span>
            <input
              type="text"
              required
              value={closeNote}
              onChange={(e) => setCloseNote(e.target.value)}
              placeholder="Short note explaining why this stalled trip was closed"
              className="flex-1 min-w-52 px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-amber-300 dark:border-amber-800 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => {
                setClosingRideId(null);
                setCloseNote('');
              }}
              className="px-3.5 py-2 text-sm text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-500 rounded-lg whitespace-nowrap"
            >
              Confirm Close
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Route</th>
                <th className="px-5 py-3.5">Passenger &amp; Driver</th>
                <th className="px-5 py-3.5">Fare &amp; Distance</th>
                <th className="px-5 py-3.5">Requested</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredRides.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500 dark:text-slate-400">
                    No trips match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRides.map((ride) => {
                  const canAdminClose = !['COMPLETED', 'CANCELLED', 'NO_DRIVER_FOUND', 'EXPIRED'].includes(
                    ride.status
                  );
                  const isSelected = selectedRideId === ride.id;
                  return (
                    <tr
                      key={ride.id}
                      onClick={() => setSelectedRideId(isSelected ? null : ride.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-50/60 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {friendlyRideStatus(ride.status)}
                        </div>
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {ride.id.slice(0, 8)}
                          {ride.stalled ? (
                            <span className="ml-1.5 text-amber-600 dark:text-amber-400 font-semibold">
                              STALLED
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {ride.pickup_address}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          -&gt; {ride.destination_address}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-slate-900 dark:text-slate-100">
                          {ride.passenger_snapshot?.name || ride.passenger_id.slice(0, 8)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Driver: {ride.driver_snapshot?.name || 'Unassigned'}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono tabular-nums">
                        <div className="text-slate-900 dark:text-slate-100 font-semibold">
                          {formatBirr(ride.fare_santim)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {(ride.distance_meters / 1000).toFixed(2)} km
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {formatAddisShortTime(ride.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {canAdminClose ? (
                          <button
                            type="button"
                            onClick={() => {
                              setClosingRideId(ride.id);
                              setCloseNote('');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 rounded-md hover:bg-amber-50 dark:hover:bg-amber-950/40 whitespace-nowrap inline-flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Close Stalled</span>
                          </button>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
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
