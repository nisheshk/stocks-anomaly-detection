import { AuthView } from '@neondatabase/auth/react';
import Link from 'next/link';

export default async function AuthPage({ params }: { params: Promise<{ path: string }> }) {
  const { path } = await params;

  const getTitle = (path: string) => {
    switch (path) {
      case 'sign-in':
        return 'Sign in to your account';
      case 'sign-up':
        return 'Create your account';
      default:
        return 'Authentication';
    }
  };

  const getSubtitle = (path: string) => {
    switch (path) {
      case 'sign-in':
        return 'Access the stock anomaly detection dashboard';
      case 'sign-up':
        return 'Join the stock anomaly detection platform';
      default:
        return '';
    }
  };

  const getAlternateLink = (path: string) => {
    if (path === 'sign-in') {
      return {
        text: "Don't have an account?",
        linkText: 'Sign up here',
        href: '/auth/sign-up'
      };
    } else if (path === 'sign-up') {
      return {
        text: 'Already have an account?',
        linkText: 'Sign in here',
        href: '/auth/sign-in'
      };
    }
    return null;
  };

  const alternateLink = getAlternateLink(path);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center py-6 px-4 sm:py-12 sm:px-6 lg:px-8">
      <div className="max-w-md sm:max-w-lg w-full">
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 leading-tight">
            {getTitle(path)}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 px-2">
            {getSubtitle(path)}
          </p>
        </div>
        
        {/* Auth Form Card */}
        <div className="bg-white/90 backdrop-blur-sm py-8 px-6 sm:py-12 sm:px-10 shadow-2xl rounded-xl sm:rounded-2xl border border-white/30 auth-form-container">
          <div className="max-w-sm mx-auto">
            <AuthView path={path} />
          </div>
        </div>
        
        {/* Footer Links */}
        <div className="text-center mt-8 sm:mt-10">
          {alternateLink && (
            <div className="mb-6">
              <span className="text-sm text-gray-600">{alternateLink.text}</span>
              <Link 
                href={alternateLink.href} 
                className="ml-2 font-semibold text-blue-600 hover:text-blue-700 transition-all duration-200 hover:underline underline-offset-2 text-sm"
              >
                {alternateLink.linkText}
              </Link>
            </div>
          )}
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors duration-200 group text-sm font-medium"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}