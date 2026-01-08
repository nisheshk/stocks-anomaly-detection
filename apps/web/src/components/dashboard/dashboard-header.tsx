/**
 * Dashboard header component
 */

'use client';

import { User } from '@/types';

interface DashboardHeaderProps {
  user?: User;
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.name || user?.email || 'User'}!
          </h1>
          <p className="text-gray-600 mt-2">
            Monitor real-time stock trading anomalies
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">System Status</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-600">Healthy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}