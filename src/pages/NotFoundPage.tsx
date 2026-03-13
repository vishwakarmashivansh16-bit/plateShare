import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-extrabold tracking-tight">Page not found</h1>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-slate-300">That route doesn’t exist in this demo app.</p>
          <div className="mt-4">
            <Link to="/">
              <Button>Go home</Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

