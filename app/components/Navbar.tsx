'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const [role, setRole] = useState<string>('customer');

  useEffect(() => {
    const savedRole = localStorage.getItem('user_role');
    if (savedRole) setRole(savedRole);
  }, [pathname]);

  const handleRoleChange = (newRole: string) => {
    setRole(newRole);
    localStorage.setItem('user_role', newRole);
    window.location.reload();
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 md:gap-6">
          <a href="/" className="font-bold text-lg text-emerald-700 whitespace-nowrap cursor-pointer">
            당구 프로 케어
          </a>
          <div className="flex items-center gap-1 text-sm font-medium">
            <a
              href="/"
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                pathname === '/' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              정찰제 예약·스토어
            </a>
            <a
              href="/orders"
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                pathname === '/orders' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              내 예약·주문 조회
            </a>
            <a
              href="/tech"
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                pathname === '/tech' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              기사 현장 관리
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={role}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 cursor-pointer"
            title="테스트용 권한 전환"
          >
            <option value="customer">권한: 고객</option>
            <option value="tech">권한: 직영 기사</option>
            <option value="admin">권한: 관리자</option>
          </select>
          <a
            href="/login"
            className="text-xs font-semibold px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-700 whitespace-nowrap cursor-pointer"
          >
            로그인
          </a>
        </div>
      </div>
    </nav>
  );
}