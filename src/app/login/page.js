"use client";
import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithRedirect } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  if (user) {
    return null; // prevent rendering login page while redirecting
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithRedirect(auth, provider);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      <div className="aurora" style={{ top: '-100px' }}></div>
      <div className="relative z-10 w-full max-w-md p-8 bg-white border border-[#E6E8F0] rounded-[24px] shadow-[0_20px_48px_-12px_rgba(20,22,31,0.16)] text-[#14161F]">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#5B5FEF] to-[#8B8EF5] shadow-sm flex items-center justify-center mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" className="w-6 h-6">
              <path d="M10 13a5 5 0 0 0 7.07 0l1.93-1.93a5 5 0 0 0-7.07-7.07L10.5 5.5"/>
              <path d="M14 11a5 5 0 0 0-7.07 0L4.99 12.93a5 5 0 0 0 7.07 7.07l1.5-1.5"/>
            </svg>
          </div>
          <h1 className="font-['Manrope'] font-extrabold text-[28px] tracking-tight mb-2">Welcome Back</h1>
          <p className="text-[#70738C] text-[15px] text-center">Sign in to manage your project directory</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#F0506E1A] text-[#F0506E] border border-[#F0506E33] rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold">Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full bg-[#F0F1F7] border-[1.5px] border-transparent rounded-[12px] px-4 py-3 text-[15px] outline-none transition-all focus:border-[#5B5FEF] focus:bg-white focus:shadow-[0_0_0_4px_#5B5FEF33]"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-[#F0F1F7] border-[1.5px] border-transparent rounded-[12px] px-4 py-3 text-[15px] outline-none transition-all focus:border-[#5B5FEF] focus:bg-white focus:shadow-[0_0_0_4px_#5B5FEF33]"
            />
          </div>
          <button
            type="submit"
            className="w-full h-[48px] mt-2 rounded-[12px] bg-gradient-to-br from-[#5B5FEF] to-[#4640D6] text-white font-bold text-[15px] shadow-[0_10px_22px_-8px_#5B5FEF66] transition-transform active:scale-[0.98] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-8px_#5B5FEF80]"
          >
            Sign In
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-[#E6E8F0]"></div>
          <span className="text-[#A2A4B8] text-[13px] font-semibold">OR</span>
          <div className="flex-1 h-px bg-[#E6E8F0]"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full h-[48px] flex items-center justify-center gap-3 rounded-[12px] bg-white border-[1.5px] border-[#E6E8F0] text-[#14161F] font-bold text-[15px] transition-all hover:bg-[#F0F1F7] active:scale-[0.98]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
