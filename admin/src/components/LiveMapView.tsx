import React, { useMemo, useState } from 'react';
import { DillaMapCanvas } from './DillaMapCanvas';
import type { SandboxDatabase } from '../data/seedDilla';
import { formatAddisShortTime, formatBirr, getDriverStatusLabel } from '../utils/format';

interface LiveMapViewProps {
  db: SandboxDatabase;
  onInspectRide: (rideId: string) => void;
  onOpenZones: () => void;
}

export const LiveMapView: React.FC<LiveMapViewProps> = ({
  db,
  onInspectRide,
  onOpenZones,
}) => {
  const [sideTab, setSideTab] = useState<'DRIVERS' | 'RIDES'>('DRIVERS');

  const activeRides = useMemo(
    () =>
      db.rides.filter((r) =>
        ['REQUESTED', 'SEARCHING', 'DRIVER_ACCEPTED', 'ARRIVED_AT_PICKUP', 'IN_PROGRESS'].includes(
          r.status
        )
      ),
    [db.rides]
  );

  const onlineDrivers = useMemo(
    () =>
      db.drivers.filter((d) => {
        const s = getDriverStatusLabel(d);
        return s === 'Ready' || s === 'On ride' || s === 'No signal';
      }),
    [db.drivers]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Live Dilla Dispatch Map
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time driver positions, active trip routes, restricted areas, and pickup gates across Dilla.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenZones}
          className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
        >
          Manage Zones &amp; Gates
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Click any driver dot, route line, or gate on the map for details.</span>
            <span className="font-mono tabular-nums">
              {onlineDrivers.length} live drivers · {activeRides.length} active rides
            </span>
          </div>
          <DillaMapCanvas
            zones={db.restricted_zones}
            meetingPoints={db.meeting_points}
            driverLocations={db.driver_locations}
            drivers={db.drivers}
            profiles={db.profiles}
            rides={db.rides}
            heightClass="h-[560px]"
          />
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 bg-slate-50 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setSideTab('DRIVERS')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                sideTab === 'DRIVERS'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Live Drivers ({db.drivers.length})
            </button>
            <button
              type="button"
              onClick={() => setSideTab('RIDES')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                sideTab === 'RIDES'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Active Trips ({activeRides.length})
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 overflow-y-auto max-h-[560px] flex-1">
            {sideTab === 'DRIVERS' ? (
              db.drivers.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No drivers registered.</div>
              ) : (
                db.drivers.map((drv) => {
                  const prof = db.profiles.find((p) => p.id === drv.id);
                  const loc = db.driver_locations.find((l) => l.driver_id === drv.id);
                  const status = getDriverStatusLabel(drv);
                  const statusClass =
                    status === 'Ready'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : status === 'On ride'
                        ? 'text-blue-600 dark:text-blue-400'
                        : status === 'No signal'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-500 dark:text-slate-400';

                  return (
                    <div key={drv.id} className="px-4 py-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {prof?.name || drv.login_id}
                        </span>
                        <span className={`text-xs font-mono font-semibold ${statusClass}`}>
                          {status}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {drv.plate} · {drv.color} {drv.model}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-400">
                        {loc
                          ? `${loc.location.lat.toFixed(4)}, ${loc.location.lng.toFixed(4)} · ${formatAddisShortTime(loc.updated_at)}`
                          : 'No recent GPS location'}
                      </div>
                    </div>
                  );
                })
              )
            ) : activeRides.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No active rides at the moment.
              </div>
            ) : (
              activeRides.map((ride) => (
                <button
                  key={ride.id}
                  type="button"
                  onClick={() => onInspectRide(ride.id)}
                  className="w-full text-left px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {ride.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatBirr(ride.fare_santim)}
                    </span>
                  </div>
                  <div className="text-sm text-slate-800 dark:text-slate-200 truncate">
                    {ride.pickup_address} -&gt; {ride.destination_address}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Passenger: {ride.passenger_snapshot?.name || 'Guest'} · Driver:{' '}
                    {ride.driver_snapshot?.name || 'Matching...'}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
