import React from 'react';
import { FaMap } from 'react-icons/fa6';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Skeleton } from '@/components/Skeleton';

export function MapCard({
  title,
  state,
  children,
}: {
  title: string;
  state:
    | { kind: 'loading' }
    | { kind: 'error'; message: string }
    | { kind: 'ready' };
  children?: React.ReactNode;
}) {
  return (
    <Card className="relative h-[380px] overflow-hidden sm:h-[520px]">
      <CardHeader className="flex items-center justify-between">
        <div className="text-sm font-extrabold tracking-tight">{title}</div>
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900/60 text-slate-200 ring-1 ring-slate-700/60">
          <FaMap />
        </div>
      </CardHeader>
      <CardBody className="h-[calc(100%-70px)]">
        {state.kind === 'ready' ? (
          <div className="h-full">{children}</div>
        ) : state.kind === 'loading' ? (
          <div className="h-full">
            <Skeleton className="h-full w-full rounded-2xl" />
          </div>
        ) : (
          <div className="grid h-full place-items-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/50 p-6 text-center">
            <div className="max-w-sm">
              <div className="text-base font-extrabold tracking-tight">Map failed to load</div>
              <p className="mt-2 text-sm text-slate-300">{state.message}</p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

