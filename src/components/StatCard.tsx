import React from 'react';
import { Card, CardBody } from './Card';

export function StatCard({
  label,
  value,
  icon,
  helper,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  helper?: string;
}) {
  return (
    <Card className="h-full">
      <CardBody>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {label}
            </div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">{value}</div>
            {helper ? <div className="mt-1 text-xs text-slate-400">{helper}</div> : null}
          </div>
          {icon ? (
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900/60 text-slate-100 ring-1 ring-slate-700/60">
              <span className="text-lg">{icon}</span>
            </div>
          ) : null}
        </div>
      </CardBody>
    </Card>
  );
}

