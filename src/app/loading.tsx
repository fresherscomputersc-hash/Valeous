import React from 'react';
import { CampaignGridSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { ColdStartScreen } from '@/components/ui/ColdStartScreen';

export default function Loading() {
  return (
    <div className="space-y-8" role="status" aria-busy="true" aria-label="Loading page content">
      <div className="space-y-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <CampaignGridSkeleton count={6} />
      <ColdStartScreen />
    </div>
  );
}
