'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Navbar from './components/Navbar';

const supabase = createClient(
  'https://wbetmpmvnfnagrdzcauc.supabase.co',
  'sb_publishable_qSuxOmGgzXcEiF3eQBZWdQ_EUtx-7rZ'
);

interface PriceRule {
  id: string;
  rule_type: string;
  table_type: string;
  item_name: string;
  unit_price: number;
}

interface Product {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  stock: number;
}

export default function Home() {
  const [priceRules, setPriceRules] = useState<PriceRule[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // 예약 상태
  const [selectedRuleIds, setSelectedRuleIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [reserveStatus, setReserveStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // 용품 구매 상태
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderQty, setOrderQty] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [shippingAddr, setShippingAddr] = useState('');
  const [orderStatus, setOrderStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: rulesData, error: rulesError } = await supabase
          .from('price_rules')
          .select('*')
          .order('rule_type', { ascending: true });
        if (rulesError) throw rulesError;

        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true);
        if (productsError) throw productsError;

        setPriceRules(rulesData || []);
        setProducts(productsData || []);
      } catch (err: any) {
        setErrorMsg(err.message || '데이터를 불러오는 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const toggleRule = (id: string) => {
    setSelectedRuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedRules = priceRules.filter((r) => selectedRuleIds.includes(r.id));
  const totalPrice = selectedRules.reduce((sum, r) => sum + r.unit_price, 0);

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReserveStatus('submitting');
    try {
      const { error } = await supabase.from('reservations').insert([
        {
          customer_name: customerName,
          phone,
          address,
          visit_date: visitDate || null,
          selected_items: selectedRules.map((r) => r.item_name).join(', '),
          estimated_price: totalPrice,
          status: 'pending',
        },
      ]);
      if (error) throw error;
      setReserveStatus('success');
      setSelectedRuleIds([]);
  } catch (err: any) {
      console.error(err);
      alert('실제 예약 오류 원인: ' + (err?.message || JSON.stringify(err)));
      setReserveStatus('error');
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setOrderStatus('submitting');
    try {
      const { error } = await supabase.from('orders').insert([
        {
          product_name: selectedProduct.name,
          quantity: orderQty,
          total_price: selectedProduct.price * orderQty,
          buyer_name: buyerName,
          phone: buyerPhone,
          address: shippingAddr,
          status: 'ordered',
        },
      ]);
      if (error) throw error;
      setOrderStatus('success');
   } catch (err: any) {
      console.error(err);
      alert('실제 주문 오류 원인: ' + (err?.message || JSON.stringify(err)));
      setOrderStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-32">
      <Navbar />

      <main className="max-w-5xl mx-auto p-6 md:p-10 space-y-10">
        <header className="border-b border-slate-200 pb-5">
          <h1 className="text-2xl font-bold text-slate-900">정찰제 당구대 수리·천갈이 예약 & 스토어</h1>
          <p className="text-sm text-slate-500 mt-1">
            원하는 시공 항목을 클릭해 예상 정찰가를 계산하거나, 당구 용품을 바로 주문하세요.
          </p>
        </header>

        {loading && (
          <div className="p-8 text-center text-slate-500 bg-white rounded-xl shadow-sm">
            Supabase에서 데이터를 불러오는 중입니다...
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            <strong>연결 오류:</strong> {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && (
          <>
            {/* 정찰제 단가표 */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">🔧 직영 기사 정찰제 단가표</h2>
                <span className="text-xs text-emerald-700 font-medium">
                  항목을 클릭해 선택하세요 ({selectedRuleIds.length}개 선택됨)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {priceRules.map((rule) => {
                  const isSelected = selectedRuleIds.includes(rule.id);
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      onClick={() => toggleRule(rule.id)}
                      className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-sm'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 mr-2">
                          {rule.table_type}
                        </span>
                        <span className="font-medium">{rule.item_name}</span>
                        <p className="text-xs text-slate-400 mt-1">
                          {isSelected ? '✓ 견적에 포함됨' : '클릭하여 견적에 추가'}
                        </p>
                      </div>
                      <div className="text-right font-bold text-emerald-700">
                        {rule.unit_price.toLocaleString()}원
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 당구 용품 스토어 */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">🛒 추천 당구 용품 & 패키지</h2>
                <span className="text-xs text-slate-500">총 {products.length}개 상품</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="p-5 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {product.category === 'personal'
                          ? '개인용품'
                          : product.category === 'business'
                          ? '업소자재'
                          : '시공패키지'}
                      </span>
                      <h3 className="font-bold text-lg mt-2">{product.name}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{product.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {product.price.toLocaleString()}원
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProduct(product);
                          setOrderQty(1);
                          setOrderStatus('idle');
                        }}
                        className="text-xs font-semibold px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-700 cursor-pointer"
                      >
                        구매하기
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {/* 하단 고정 견적 바 */}
      {selectedRuleIds.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg p-4 z-40">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">선택된 항목 {selectedRuleIds.length}개</p>
              <p className="text-lg font-bold text-emerald-700">
                예상 정찰가: {totalPrice.toLocaleString()}원
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setReserveStatus('idle');
                setIsModalOpen(true);
              }}
              className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 cursor-pointer"
            >
              정찰제 예약 신청하기
            </button>
          </div>
        </div>
      )}

      {/* 예약 신청 모달 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold">직영 기사 방문 예약</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
            {reserveStatus === 'success' ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-2xl">✅</p>
                <h4 className="font-bold text-lg text-emerald-700">예약이 접수되었습니다!</h4>
                <p className="text-sm text-slate-500">
                  상단 [내 예약·주문 조회] 또는 [기사 현장 관리]에서 확인하실 수 있습니다.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="mt-4 w-full py-2.5 bg-slate-900 text-white rounded-xl font-medium cursor-pointer"
                >
                  닫기
                </button>
              </div>
            ) : (
              <form onSubmit={handleReservationSubmit} className="space-y-4">
                <div className="p-3 bg-emerald-50 rounded-lg text-sm">
                  <p className="font-semibold text-emerald-800">
                    예상 금액: {totalPrice.toLocaleString()}원
                  </p>
                  <p className="text-xs text-emerald-700 mt-1">
                    {selectedRules.map((r) => r.item_name).join(', ')}
                  </p>
                </div>
                <div className="space-y-3">
                  <input required type="text" placeholder="이름 또는 상호명" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                  <input required type="tel" placeholder="연락처 (예: 010-1234-5678)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                  <input required type="text" placeholder="방문 주소" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                  <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                </div>
                {reserveStatus === 'error' && (
                  <p className="text-xs text-red-600">저장 중 오류가 발생했습니다. 테이블 컬럼을 확인해 주세요.</p>
                )}
                <button type="submit" disabled={reserveStatus === 'submitting'} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-50 cursor-pointer">
                  {reserveStatus === 'submitting' ? '접수 중...' : '예약 확정하기'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 용품 주문 모달 */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold">용품 주문하기</h3>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
            {orderStatus === 'success' ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-2xl">🎉</p>
                <h4 className="font-bold text-lg text-blue-700">주문이 완료되었습니다!</h4>
                <p className="text-sm text-slate-500">상단 [내 예약·주문 조회]에서 주문 내역을 확인할 수 있습니다.</p>
                <button type="button" onClick={() => setSelectedProduct(null)} className="mt-4 w-full py-2.5 bg-slate-900 text-white rounded-xl font-medium cursor-pointer">
                  닫기
                </button>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div className="p-3 bg-blue-50 rounded-lg text-sm">
                  <p className="font-bold text-blue-900">{selectedProduct.name}</p>
                  <p className="text-xs text-blue-700 mt-1">
                    단가: {selectedProduct.price.toLocaleString()}원
                  </p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">수량</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setOrderQty((q) => Math.max(1, q - 1))} className="w-8 h-8 rounded border bg-slate-100 font-bold cursor-pointer">-</button>
                    <span className="w-8 text-center font-bold">{orderQty}</span>
                    <button type="button" onClick={() => setOrderQty((q) => q + 1)} className="w-8 h-8 rounded border bg-slate-100 font-bold cursor-pointer">+</button>
                  </div>
                </div>
                <div className="space-y-3">
                  <input required type="text" placeholder="받는 분 이름" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                  <input required type="tel" placeholder="연락처" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                  <input required type="text" placeholder="배송지 주소" value={shippingAddr} onChange={(e) => setShippingAddr(e.target.value)} className="w-full p-2.5 border rounded-lg text-sm" />
                </div>
                <div className="pt-2 border-t flex items-center justify-between font-bold">
                  <span>총 결제 금액</span>
                  <span className="text-lg text-blue-700">{(selectedProduct.price * orderQty).toLocaleString()}원</span>
                </div>
                {orderStatus === 'error' && (
                  <p className="text-xs text-red-600">주문 저장 오류: Supabase orders 테이블 컬럼을 확인해 주세요.</p>
                )}
                <button type="submit" disabled={orderStatus === 'submitting'} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
                  {orderStatus === 'submitting' ? '주문 처리 중...' : '주문 확정하기'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}