'use client';
import { authClient } from '@/lib/auth/client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { data: session, isPending, error } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    console.log('Dashboard - Session state:', { session, isPending, error });
    
    if (!isPending && session === null) {
      console.log('No session found, redirecting to sign-in');
      router.push('/auth/sign-in');
    }
  }, [session, isPending, error, router]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {session.user?.name || session.user?.email}!
        </h1>
        <p className="text-gray-600 mt-2">
          Monitor real-time stock trading anomalies
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-800">Total Volume</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">20,000/sec</p>
              <p className="text-sm text-gray-500 mt-1">Orders processed</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-800">Active Anomalies</h3>
              <p className="text-3xl font-bold text-red-600 mt-2">12</p>
              <p className="text-sm text-gray-500 mt-1">Pending review</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-800">AI Decision Accuracy</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">94.2%</p>
              <p className="text-sm text-gray-500 mt-1">This month</p>
            </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Live Order Ticker</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">AAPL - $150.25</span>
                    <span className="text-xs text-gray-500">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Anomaly Alerts</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                <div className="p-3 bg-red-50 border-l-4 border-red-400 rounded">
                  <p className="text-sm font-medium text-red-800">Fat-Finger Alert</p>
                  <p className="text-xs text-red-600">TSLA order 5σ above user mean</p>
                </div>
                <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                  <p className="text-sm font-medium text-yellow-800">Impossible Travel</p>
                  <p className="text-xs text-yellow-600">User login from 2 locations</p>
                </div>
              </div>
            </div>
      </div>
    </div>
  );
}