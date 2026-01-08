'use client';
import { useEffect, useState } from 'react';
import { authClient } from '@/lib/auth/client';
import { useRouter } from 'next/navigation';

export default function AuthRedirectHandler() {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted before accessing sessionStorage
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && session && typeof window !== 'undefined') {
      // Check if there's a stored redirect destination
      const redirectTo = sessionStorage.getItem('redirectAfterAuth');
      if (redirectTo) {
        sessionStorage.removeItem('redirectAfterAuth');
        router.push(redirectTo);
      }
    }
  }, [session, router, mounted]);

  return null; // This component doesn't render anything
}