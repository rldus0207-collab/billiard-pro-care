import type { Metadata } from 'next';
import './globals.css';
import BottomNav from './components/BottomNav';

export const metadata: Metadata = {
  title: '당구 프로 케어',
  description: '정찰제 당구대 수리·천갈이 예약 & 전문 용품 스토어',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="pb-20 bg-slate-50 text-slate-900">
        {children}
        <BottomNav />
      </body>
    </html>
  );
}