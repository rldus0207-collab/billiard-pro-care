'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function BottomNav() {
  const pathname = usePathname();
  const [role, setRole] = useState<string>('customer');

  useEffect(() => {
    const savedRole = localStorage.getItem('user_role');
    if (savedRole) setRole(savedRole);
  }, [pathname]);

  const navItems = [
    { href: '/', label: '홈', icon: '🏠' },
    { href: '/#shop', label: '용품 쇼핑몰', icon: '🛒' },
    { href: '/#reserve', label: '수리 예약', icon: '🔧' },
    {
      href: role === 'tech' ? '/tech' : '/orders',
      label: role === 'tech' ? '현장 관리' : '내 예약',
      icon: role === 'tech' ? '👷' : '📋',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-lg">
      <div className="max-w-lg mx-auto flex h-16 items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href.replace('/#shop', '/shop').replace('/#reserve', '/reserve'));

          return (
            <a
              key={item.label}
              href={item.href}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-xs font-semibold transition-colors ${
                isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-emerald-600'
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}