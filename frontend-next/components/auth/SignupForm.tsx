'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignupForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password2) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      router.push('/map');
    } catch (err: any) {
      let errorText = 'Registration failed. Please try again.';
      
      try {
        const errorMessage = typeof err.message === 'string' 
          ? JSON.parse(err.message) 
          : err.message;
        
        if (typeof errorMessage === 'object' && errorMessage !== null) {
          errorText = Object.entries(errorMessage)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('; ');
        }
      } catch {
        // If JSON parsing fails, use the original error message
        errorText = err.message || 'Registration failed. Please try again.';
      }
      
      setError(errorText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all hover:scale-105 shadow-xl">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-white mb-2">Create Account</h2>
        <p className="text-slate-400">Fill in your details to get started</p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="username" className="text-slate-300 font-medium">Username</Label>
            <Input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300 font-medium">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-slate-300 font-medium">First Name</Label>
              <Input
                id="first_name"
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="last_name" className="text-slate-300 font-medium">Last Name</Label>
              <Input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300 font-medium">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password2" className="text-slate-300 font-medium">Confirm Password</Label>
            <Input
              id="password2"
              name="password2"
              type="password"
              value={formData.password2}
              onChange={handleChange}
              required
              disabled={loading}
              className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all hover:border-slate-500"
            />
          </div>
        </div>
        
        <div className="flex flex-col space-y-3 mt-6">
          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-lg shadow-xl hover:shadow-green-500/50 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100" 
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push('/auth/login')}
            disabled={loading}
            className="text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
          >
            Already have an account? Sign in
          </Button>
        </div>
      </form>
    </div>
  );
}
