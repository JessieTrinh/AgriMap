'use client';

import Link from 'next/link';
import { Wheat, ArrowLeft } from 'lucide-react';
import SignupForm from '@/components/auth/SignupForm';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';
import { Separator } from '@/components/ui/separator';

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-green-500 rounded-full filter blur-3xl opacity-10 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-10 animate-pulse delay-1000"></div>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center">
              <Wheat className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">AgriMap</span>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30">
              Saskatchewan
            </span>
          </div>
          <Link 
            href="/" 
            className="flex items-center space-x-2 text-slate-300 hover:text-white transition-all hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-[calc(100vh-120px)] items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-white mb-2">Join AgriMap</h1>
            <p className="text-slate-300">Create your account to get started</p>
          </div>
          
          <SignupForm />
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-800 px-4 text-slate-400 font-medium">Or continue with</span>
            </div>
          </div>
          
          <GoogleLoginButton />
        </div>
      </div>
    </div>
  );
}
