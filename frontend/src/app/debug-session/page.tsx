'use client';
import { authClient } from '@/lib/auth/client';

export default function DebugSessionPage() {
  const { data: session, isPending, error } = authClient.useSession();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Session Debug</h1>
      <div className="bg-gray-100 p-4 rounded-lg">
        <h2 className="font-semibold mb-2">Session State:</h2>
        <pre className="text-sm">
          {JSON.stringify(
            {
              session: session,
              isPending: isPending,
              error: error,
            },
            null,
            2
          )}
        </pre>
      </div>
    </div>
  );
}