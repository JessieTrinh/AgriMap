'use client';

import SignupForm from '@/components/auth/SignupForm';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';
import { Separator } from '@/components/ui/separator';

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">AgriMap</h1>
          <p className="text-muted-foreground">Disease Watch & Crop Management</p>
        </div>
        
        <SignupForm />
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>
        
        <GoogleLoginButton />
      </div>
    </div>
  );
}
