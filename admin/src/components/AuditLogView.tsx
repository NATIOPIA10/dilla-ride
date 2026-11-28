import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Download, Search } from 'lucide-react';
import type { SandboxDatabase } from '../data/seedDilla';
import { downloadCsv, formatAddisTime } from '../utils/format';

interface AuditLogViewProps {
  db: SandboxDatabase;
}

const ACTION_LABELS: Record<string, string> = {
  createDriver: 'Created Driver Account',
  approveDriver: 'Updated Driver Approval',
  blockUser: 'Changed User Access (Block/Unblock)',
  updateFareConfig: 'Published New Fare Version',
  updateSettings: 'Updated System Settings',
  saveRestrictedZone: 'Saved Restricted Zone',
  saveMeetingPoint: 'Saved Gate Meeting Point',
  resolveDispute: 'Resolved Payment Dispute',
  closeStalledRide: 'Closed Stalled Trip',
  markCommissionPaid: 'Marked Commission Paid',
  acknowledgeSos: 'Acknowledged SOS Alert',
  resolveSos: 'Resolved SOS Alert',
};

export const AuditLogView: React.FC<AuditLogViewProps> = ({ db }) => {
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [logSearch, setLogSearch] = useState('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const auditActions = useMemo(() => {
    return Array.from(new Set(db.audit_logs.map((a) => a.action))).sort();
  }, [db.audit_logs]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return db.audit_logs.filter((a) => {
      if (actionFilter !== 'ALL' && a.action !== actionFilter) return false;
      if (!q) return true;
      return (
        a.action.toLowerCase().includes(q) ||
        (ACTION_LABELS[a.action] || '').toLowerCase().includes(q) ||
        a.target.toLowerCase().includes(q) ||
        JSON.stringify(a.after || {}).toLowerCase().includes(q)
      );
    });
  }, [db.audit_logs, actionFilter, logSearch]);

  const handleExportLogsCsv = () => {
    downloadCsv(
      `dilla-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Timestamp', 'Actor Role', 'Actor ID', 'Action', 'Target', 'Before', 'After'],
      filteredLogs.map((log) => [
        log.created_at,
        log.actor_role,
        log.actor_id,
        log.action,
        log.target,
        JSON.stringify(log.before),
        JSON.stringify(log.after),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Admin Activity &amp; Audit Log
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Immutable record of every driver approval, block, fare update, dispute decision, and SOS resolution.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportLogsCsv}
          className="px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-56 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Search action, target ID, or note"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
          >
            <option value="ALL">All Activities ({db.audit_logs.length})</option>
            {auditActions.map((act) => (
              <option key={act} value={act}>
                {ACTION_LABELS[act] || act}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filteredLogs.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No audit log entries match the current filter.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const expanded = expandedLogId === log.id;
              return (
                <div key={log.id} className="px-5 py-3.5 text-sm">
                  <button
                    type="button"
                    onClick={() => setExpandedLogId(expanded ? null : log.id)}
                    className="w-full flex flex-wrap items-center justify-between gap-2 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      {expanded ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {log.target}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatAddisTime(log.created_at)}
                    </span>
                  </button>
                  {expanded && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
                        <div className="text-slate-500 dark:text-slate-400 mb-1">Before</div>
                        <pre className="text-slate-800 dark:text-slate-200">
                          {JSON.stringify(log.before, null, 2)}
                        </pre>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
                        <div className="text-slate-500 dark:text-slate-400 mb-1">After</div>
                        <pre className="text-slate-800 dark:text-slate-200">
                          {JSON.stringify(log.after, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
