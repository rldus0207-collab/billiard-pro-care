'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Navbar from '../components/Navbar';

const supabase = createClient(
  'https://wbetmpmvnfnagrdzcauc.supabase.co',
  'sb_publishable_qSuxOmGgzXcEiF3eQBZWdQ_EUtx-7rZ'
);

export default function OrdersPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from('reservations').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ]).then(([r, o]) => {
      setReservations(r.data || []);
      setOrders(o.data || []);
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
        <section className="space-y-3">
          <h2 className="text-xl font-bold">🔧 수리·천갈이 예약 내역 ({reservations.length}건)</h2>
          <div className="space-y-3">
            {reservations.map((r) => (
              <div key={r.id} className="p-4 bg-white rounded-xl border flex justify-between items-center">
                <div>
                  <p className="font-bold">{r.customer_name} · {r.selected_items}</p>
                  <p className="text-xs text-slate-500">{r.address} ({r.visit_date || '날짜 미정'})</p>
                </div>
                <span className="font-bold text-emerald-700">{(r.estimated_price || 0).toLocaleString()}원</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">🛒 당구 용품 주문 내역 ({orders.length}건)</h2>
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="p-4 bg-white rounded-xl border flex justify-between items-center">
                <div>
                  <p className="font-bold">{o.product_name} ({o.quantity}개)</p>
                  <p className="text-xs text-slate-500">{o.buyer_name} · {o.address}</p>
                </div>
                <span className="font-bold text-blue-700">{(o.total_price || 0).toLocaleString()}원</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}