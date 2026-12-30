'use client';

import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';

export default function LoginPage() {
  const router = useRouter();

  const loginAs = (role: string) => {
    localStorage.setItem('user_role', role);
    router.push(role === 'tech' ? '/tech' : '/');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="max-w-md mx-auto p-6 mt-12">
        <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-5 text-center">
          <h1 className="text-2xl font-bold text-emerald-700">당구 프로 케어 로그인</h1>
          <p className="text-sm text-slate-500">
            소셜 로그인 연동 전, 권한별 화면을 바로 체험해 보세요.
          </p>
          <div className="space-y-3 pt-2">
            <button onClick={() => loginAs('customer')} className="w-full py-3 bg-[#FEE500] text-slate-900 font-bold rounded-xl cursor-pointer">
              카카오로 고객 로그인 (체험)
            </button>
            <button onClick={() => loginAs('tech')} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl cursor-pointer">
              직영 기사 계정으로 로그인
            </button>
            <button onClick={() => loginAs('admin')} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl cursor-pointer">
              관리자 계정으로 로그인
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}