/**
 * Landing page component for the stock anomaly detection application
 */

'use client';

import Link from "next/link";
import { authClient } from '@/lib/auth/client';

export function LandingPage() {
  const { data: session } = authClient.useSession();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-6 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Stock Anomaly Detection
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Real-time monitoring and AI-powered detection of trading anomalies.
            Protecting your trading operations with intelligent alerts and autonomous decision making.
          </p>
          
          {!session ? (
            <div className="space-x-4">
              <Link 
                href="/auth/sign-in"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/auth/sign-up"
                className="bg-transparent hover:bg-blue-50 text-blue-600 font-bold py-3 px-6 rounded-lg border border-blue-600 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <Link 
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Go to Dashboard
            </Link>
          )}
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Fat-Finger Detection</h3>
            <p className="text-gray-600">AI identifies orders that deviate significantly from user patterns using statistical analysis.</p>
          </div>
          
          <div className="text-center p-6">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Impossible Travel</h3>
            <p className="text-gray-600">Detects suspicious login patterns from geographically impossible locations within short timeframes.</p>
          </div>
          
          <div className="text-center p-6">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Processing</h3>
            <p className="text-gray-600">Handles 20,000+ orders per second with Spark Streaming for instant anomaly detection.</p>
          </div>
        </div>
      </div>
    </div>
  );
}