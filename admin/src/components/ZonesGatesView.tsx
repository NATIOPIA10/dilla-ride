import React, { useState } from 'react';
import { MapPin, Plus, RotateCcw, Undo2 } from 'lucide-react';
import type { LatLng, ZoneType } from '../contract/types';
import type { SandboxDatabase } from '../data/seedDilla';
import { backend } from '../services/dillaBackend';
import { DillaMapCanvas } from './DillaMapCanvas';

interface ZonesGatesViewProps {
  db: SandboxDatabase;
}

export const ZonesGatesView: React.FC<ZonesGatesViewProps> = ({ db }) => {
  const [mapToolMode, setMapToolMode] = useState<'ZONE' | 'MEETING_POINT'>('ZONE');
  const [zoneName, setZoneName] = useState('');
  const [zoneType, setZoneType] = useState<ZoneType>('AREA');
  const [bufferMeters, setBufferMeters] = useState('15');
  const [draftPoints, setDraftPoints] = useState<LatLng[]>([]);
  const [mpName, setMpName] = useState('');
  const [mpZoneId, setMpZoneId] = useState(db.restricted_zones[0]?.id || '');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const handleMapClick = (pt: LatLng) => {
    if (mapToolMode === 'MEETING_POINT') {
      setDraftPoints([pt]);
    } else {
      setDraftPoints((prev) => [...prev, pt]);
    }
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await backend.saveRestrictedZone({
        name: zoneName,
        type: zoneType,
        points: draftPoints,
        buffer_meters: zoneType === 'ROAD' ? Number(bufferMeters) : null,
        active: true,
      });
      setNoticeMsg(`Saved restricted zone (${res.zone_id}).`);
      setZoneName('');
      setDraftPoints([]);
      setMpZoneId(res.zone_id);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save zone.');
    }
  };

  const handleSaveMeetingPoint = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);
    const pt = draftPoints[0];
    if (!pt) {
      setErrorMsg('Click a spot on the Dilla map first to place the pickup gate.');
      return;
    }
    try {
      const res = await backend.saveMeetingPoint({
        name: mpName,
        location: pt,
        zone_id: mpZoneId || db.restricted_zones[0]?.id || '',
        active: true,
      });
      setNoticeMsg(`Saved pickup gate (${res.point_id.slice(0, 8)}).`);
      setMpName('');
      setDraftPoints([]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save gate.');
    }
  };

  const handleToggleZone = async (zoneId: string) => {
    const zone = db.restricted_zones.find((z) => z.id === zoneId);
    if (!zone) return;
    setErrorMsg(null);
    try {
      await backend.saveRestrictedZone({
        zone_id: zone.id,
        name: zone.name,
        type: zone.type,
        points: zone.points,
        buffer_meters: zone.buffer_meters,
        active: !zone.active,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update zone.');
    }
  };

  const handleToggleMeetingPoint = async (pointId: string) => {
    const mp = db.meeting_points.find((m) => m.id === pointId);
    if (!mp) return;
    setErrorMsg(null);
    try {
      await backend.saveMeetingPoint({
        point_id: mp.id,
        name: mp.name,
        location: mp.location,
        zone_id: mp.zone_id,
        active: !mp.active,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update gate.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Restricted Zones &amp; Pickup Gates
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Draw areas where motorcycles cannot pick up (like campuses), banned roads, and suggested pickup gates outside those zones.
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
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Interactive Zone Map
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {mapToolMode === 'ZONE'
                  ? zoneType === 'AREA'
                    ? 'Click 3 or more corners on the map to outline a restricted area.'
                    : 'Click 2 or more points along a road to mark a banned street.'
                  : 'Click 1 spot outside a restricted area to place a rider pickup gate.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMapToolMode('ZONE');
                    setDraftPoints([]);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                    mapToolMode === 'ZONE'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Draw Zone / Road
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMapToolMode('MEETING_POINT');
                    setDraftPoints([]);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                    mapToolMode === 'MEETING_POINT'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Place Pickup Gate
                </button>
              </div>
              {draftPoints.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setDraftPoints((prev) => prev.slice(0, -1))}
                    className="px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftPoints([])}
                    className="px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear ({draftPoints.length})</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <DillaMapCanvas
            zones={db.restricted_zones}
            meetingPoints={db.meeting_points}
            draftPoints={draftPoints}
            onMapClick={handleMapClick}
            heightClass="h-[460px]"
          />

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Selected points:{' '}
            {draftPoints.length === 0
              ? 'none placed yet — click anywhere on the map above'
              : draftPoints.map((p) => `(${p.lat}, ${p.lng})`).join(' -> ')}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {mapToolMode === 'ZONE' ? (
            <form
              onSubmit={handleSaveZone}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
            >
              <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Save New Restricted Zone
              </div>
              <input
                type="text"
                required
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="Zone name (e.g. Dilla Stadium Grounds)"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={zoneType}
                  onChange={(e) => setZoneType(e.target.value as ZoneType)}
                  className="px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  <option value="AREA">Restricted Area (Polygon)</option>
                  <option value="ROAD">Banned Road (Line)</option>
                </select>
                {zoneType === 'ROAD' && (
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={bufferMeters}
                    onChange={(e) => setBufferMeters(e.target.value)}
                    placeholder="Road width (m)"
                    className="px-3.5 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                )}
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 rounded-lg inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Zone ({draftPoints.length} points)</span>
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleSaveMeetingPoint}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
            >
              <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Save Approved Pickup Gate
              </div>
              <input
                type="text"
                required
                value={mpName}
                onChange={(e) => setMpName(e.target.value)}
                placeholder="Gate name (e.g. Science Block Gate)"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Linked Restricted Area
                </label>
                <select
                  value={mpZoneId}
                  onChange={(e) => setMpZoneId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  {db.restricted_zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-600 rounded-lg inline-flex items-center justify-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                <span>Save Pickup Gate</span>
              </button>
            </form>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Saved Zones &amp; Gates ({db.restricted_zones.length + db.meeting_points.length})
            </div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {db.restricted_zones.map((z) => (
                <div
                  key={z.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-lg text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">{z.name}</div>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {z.type === 'AREA' ? 'Restricted Area' : 'Banned Road'} · {z.points.length} pts
                      {z.buffer_meters ? ` · ${z.buffer_meters}m` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleZone(z.id)}
                    className={`px-2.5 py-1 text-xs font-mono border rounded whitespace-nowrap ${
                      z.active
                        ? 'text-emerald-700 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                        : 'text-slate-500 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {z.active ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>
              ))}
              {db.meeting_points.map((mp) => (
                <div
                  key={mp.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-lg text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      Gate: {mp.name}
                    </div>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {mp.location.lat.toFixed(4)}, {mp.location.lng.toFixed(4)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMeetingPoint(mp.id)}
                    className={`px-2.5 py-1 text-xs font-mono border rounded whitespace-nowrap ${
                      mp.active
                        ? 'text-teal-700 border-teal-300 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900'
                        : 'text-slate-500 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {mp.active ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
