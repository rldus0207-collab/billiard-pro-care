'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Navbar from '../components/Navbar';

const supabase = createClient(
  'https://wbetmpmvnfnagrdzcauc.supabase.co',
  'sb_publishable_qSuxOmGgzXcEiF3eQBZWdQ_EUtx-7rZ'
);

export default function TechPage() {
  const [role, setRole] = useState<string>('customer');
  const [reservations, setReservations] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 기사 추가요금 입력 상태
  const [selectedResId, setSelectedResId] = useState<string>('');
  const [extraAmount, setExtraAmount] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const [resData, payData] = await Promise.all([
      supabase.from('reservations').select('*').order('created_at', { ascending: false }),
      supabase.from('additional_payments').select('*').order('created_at', { ascending: false }),
    ]);
    setReservations(resData.data || []);
    setPayments(payData.data || []);
    setLoading(false);
  };

  useEffect(() => {
    const savedRole = localStorage.getItem('user_role');
    if (savedRole) setRole(savedRole);
    fetchData();
  }, []);

  // 기사: 현장 사진 업로드 및 추가요금 요청
  const handleRequestPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResId || !extraAmount) {
      alert('예약 건과 추가 금액을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      let photoUrl = '';
      if (photoFile) {
        const fileExt = photoFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('field-photos')
          .upload(fileName, photoFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('field-photos')
          .getPublicUrl(fileName);
        photoUrl = urlData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from('additional_payments')
        .insert([
          {
            reservation_id: selectedResId,
            extra_amount: Number(extraAmount),
            reason: reason || '현장 추가 작업',
            photo_url: photoUrl,
            status: 'pending',
          },
        ]);

      if (insertError) throw insertError;

      alert('추가요금 요청이 등록되었습니다.');
      setExtraAmount('');
      setReason('');
      setPhotoFile(null);
      setSelectedResId('');
      fetchData();
    } catch (err: any) {
      alert('요청 실패: ' + (err?.message || JSON.stringify(err)));
    } finally {
      setSubmitting(false);
    }
  };

  // 고객: 추가요금 승인
  const handleApprove = async (paymentId: string) => {
    try {
      const { error } = await supabase
        .from('additional_payments')
        .update({ status: 'approved' })
        .eq('id', paymentId);

      if (error) throw error;

      alert('추가요금이 승인되어 최종 금액에 합산되었습니다.');
      fetchData();
    } catch (err: any) {
      alert('승인 실패: ' + (err?.message || JSON.stringify(err)));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">🔧 기사 현장 관리 & 추가요금 승인</h1>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-white">
            현재 권한: {role === 'tech' ? '직영 기사' : role === 'admin' ? '관리자' : '고객'}
          </span>
        </div>

        {/* 직영 기사 전용: 추가요금 요청 폼 */}
        {(role === 'tech' || role === 'admin') && (
          <section className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-emerald-700">📸 현장 사진 업로드 & 추가요금 요청</h2>
            <form onSubmit={handleRequestPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">대상 예약 선택</label>
                <select
                  value={selectedResId}
                  onChange={(e) => setSelectedResId(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-slate-50"
                  required
                >
                  <option value="">예약 건을 선택하세요</option>
                  {reservations.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.customer_name} - {r.selected_items} ({Number(r.estimated_price ?? r.base_amount ?? 0).toLocaleString()}원)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">추가 금액 (원)</label>
                  <input
                    type="number"
                    value={extraAmount}
                    onChange={(e) => setExtraAmount(e.target.value)}
                    placeholder="예: 50000"
                    className="w-full p-2.5 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">추가 사유</label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="예: 고무쿠션 4면 교체 필요"
                    className="w-full p-2.5 border rounded-lg"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">현장 사진 첨부</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="w-full text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 disabled:opacity-50"
              >
                {submitting ? '요청 중...' : '추가요금 요청 등록'}
              </button>
            </form>
          </section>
        )}

        {/* 예약 목록 및 추가요금 내역 (최종 합계 자동 계산) */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">예약별 현장 내역 ({reservations.length}건)</h2>
          {loading ? (
            <p className="text-slate-500">불러오는 중...</p>
          ) : (
            reservations.map((r) => {
              const resPayments = payments.filter(
                (p) => String(p.reservation_id) === String(r.id)
              );
              const approvedExtra = resPayments
                .filter((p) => p.status === 'approved')
                .reduce((sum, p) => sum + Number(p.extra_amount ?? p.amount ?? 0), 0);
              const basePrice = Number(r.estimated_price ?? r.base_amount ?? 0);
              const totalAmount = basePrice + approvedExtra;

              return (
                <div key={r.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-lg">{r.customer_name} · {r.selected_items}</p>
                      <p className="text-sm text-slate-500">{r.address} ({r.visit_date || '날짜 미정'})</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">
                        기본 {basePrice.toLocaleString()}원 + 승인된 추가 {approvedExtra.toLocaleString()}원
                      </p>
                      <p className="text-xl font-bold text-emerald-700">
                        최종 합계: {totalAmount.toLocaleString()}원
                      </p>
                    </div>
                  </div>

                  {/* 연결된 추가요금 요청 목록 */}
                  {resPayments.length > 0 && (
                    <div className="space-y-2 pt-3 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-500">추가요금 요청 내역</p>
                      {resPayments.map((p) => (
                        <div key={p.id} className="p-3 bg-slate-50 rounded-xl flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {p.photo_url && (
                              <a href={p.photo_url} target="_blank" rel="noreferrer">
                                <img
                                  src={p.photo_url}
                                  alt="현장 사진"
                                  className="w-16 h-16 object-cover rounded-lg border"
                                />
                              </a>
                            )}
                            <div>
                              <p className="font-bold text-sm">
                                +{Number(p.extra_amount ?? p.amount ?? 0).toLocaleString()}원 · {p.reason}
                              </p>
                              <span
                                className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold rounded-full ${
                                  p.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {p.status === 'approved' ? '승인 완료' : '고객 승인 대기'}
                              </span>
                            </div>
                          </div>

                          {/* 고객 승인 버튼 */}
                          {p.status !== 'approved' && (
                            <button
                              onClick={() => handleApprove(p.id)}
                              className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 cursor-pointer"
                            >
                              고객 승인
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}