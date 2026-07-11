import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { FiDollarSign, FiCheck, FiPrinter, FiCreditCard } from 'react-icons/fi';
import { billingAPI } from '../../services/api';

const STATUS_STYLE = {
  paid: { badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', card: 'border-emerald-200 dark:border-emerald-800' },
  unpaid: { badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', card: 'border-red-200 dark:border-red-800' },
  partial: { badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', card: 'border-yellow-200 dark:border-yellow-800' },
};

export default function PatientBills() {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState([]);
  
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedBillForPay, setSelectedBillForPay] = useState(null);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [payProcessing, setPayProcessing] = useState(false);

  const loadBills = async () => {
    setLoading(true);
    try {
      const data = await billingAPI.getAll();
      const myBills = data.filter(b => b.patientId === user?.id || b.patientName === user?.name);
      setBills(myBills);
    } catch (err) {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, [user]);

  const totalDue = bills.filter(b => b.status !== 'paid').reduce((s, b) => s + (b.total - b.paid), 0);
  const totalPaid = bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.paid, 0);

  const handleCardNumberChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 16);
    const matches = val.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    setCardNumber(parts.length > 0 ? parts.join(' ') : val);
  };

  const handleCardExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 4);
    if (val.length >= 3) {
      setCardExpiry(val.substring(0, 2) + '/' + val.substring(2));
    } else {
      setCardExpiry(val);
    }
  };

  const handleCardCvcChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 3);
    setCardCvc(val);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!selectedBillForPay) return;
    setPayProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    try {
      await billingAPI.pay(selectedBillForPay.id, { method: 'Card', amount: selectedBillForPay.total - selectedBillForPay.paid });
      toast.success('Payment successful! Receipt sent to your email.');
      setCheckoutModalOpen(false);
      setSelectedBillForPay(null);
      setCardName('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvc('');
      loadBills();
    } catch (err) {
      toast.error('Payment processing failed');
    } finally {
      setPayProcessing(false);
    }
  };

  if (loading && bills.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bills & Invoices</h1>
          <p className="page-subtitle">View your billing history and pay outstanding invoices online.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card p-5 flex items-center gap-4 border-l-4 border-red-500">
          <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <FiDollarSign className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Outstanding Balance</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">${totalDue}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4 border-l-4 border-emerald-500">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <FiCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Paid</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">${totalPaid}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4 border-l-4 border-blue-500">
          <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <FiCreditCard className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Invoices</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{bills.length}</p>
          </div>
        </div>
      </div>

      {/* Bills List */}
      <div className="space-y-4">
        {bills.map(bill => (
          <div key={bill.id} className={`card overflow-hidden border ${STATUS_STYLE[bill.status]?.card || ''}`}>
            {/* Invoice Header */}
            <div className="p-5 flex flex-wrap items-start gap-4 justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-slate-800 dark:text-white">{bill.invoiceNo}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_STYLE[bill.status]?.badge}`}>
                    {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-slate-500">Date: {bill.date} {bill.method && `· Paid via ${bill.method}`}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-800 dark:text-white">${bill.total}</p>
                {bill.status !== 'paid' && (
                  <p className="text-sm text-red-500 font-medium">Due: ${bill.total - bill.paid}</p>
                )}
              </div>
            </div>

            {/* Line Items */}
            <div className="border-t border-slate-100 dark:border-slate-800">
              <table className="w-full text-sm">
                <tbody>
                  {bill.items?.map((item, i) => (
                    <tr key={i} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0">
                      <td className="px-5 py-2.5 text-slate-600 dark:text-slate-400">{item.description}</td>
                      <td className="px-5 py-2.5 text-right font-semibold text-slate-700 dark:text-slate-300">${item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Actions */}
            <div className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5" onClick={() => window.print()}>
                <FiPrinter className="w-3.5 h-3.5" /> Print Receipt
              </button>
              {bill.status !== 'paid' && (
                <button onClick={() => { setSelectedBillForPay(bill); setCheckoutModalOpen(true); }} className="btn-primary text-xs px-4 py-1.5 flex items-center gap-1.5">
                  <FiCreditCard className="w-3.5 h-3.5" /> Pay Now
                </button>
              )}
              {bill.status === 'paid' && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <FiCheck className="w-3.5 h-3.5" /> Paid in full
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Modal */}
      <Modal isOpen={checkoutModalOpen} onClose={() => !payProcessing && setCheckoutModalOpen(false)} title="Checkout / Payment Gateway">
        {selectedBillForPay && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
              <div>
                <p className="text-xs text-slate-400">Invoice</p>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{selectedBillForPay.invoiceNo}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Amount Due</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">${selectedBillForPay.total - selectedBillForPay.paid}</p>
              </div>
            </div>

            {/* Visual Credit Card Preview */}
            <div className="relative h-48 w-full bg-gradient-to-tr from-slate-900 to-slate-850 text-white rounded-2xl p-6 shadow-xl flex flex-col justify-between overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/20 rounded-full blur-2xl" />
              <div className="flex justify-between items-start z-10">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">MediCare Health Card</p>
                  <span className="font-bold tracking-wider text-sm">Credit / Debit</span>
                </div>
                <div className="h-8 w-12 bg-white/10 rounded-md backdrop-blur-sm flex items-center justify-center font-bold text-xs uppercase tracking-wide">
                  {cardNumber.startsWith('4') ? 'VISA' : cardNumber.startsWith('5') ? 'MC' : 'CARD'}
                </div>
              </div>
              <div className="z-10">
                <p className="text-xl tracking-[0.2em] font-mono">{cardNumber || '•••• •••• •••• ••••'}</p>
              </div>
              <div className="flex justify-between items-end z-10">
                <div>
                  <p className="text-[8px] text-slate-400 uppercase">Cardholder</p>
                  <p className="text-sm font-semibold tracking-wide uppercase truncate max-w-44">{cardName || 'YOUR NAME'}</p>
                </div>
                <div>
                  <p className="text-[8px] text-slate-400 uppercase">Expires</p>
                  <p className="text-sm font-semibold tracking-wide font-mono">{cardExpiry || 'MM/YY'}</p>
                </div>
              </div>
            </div>

            {/* Card Inputs Form */}
            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div>
                <label className="label">Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="input uppercase"
                  value={cardName}
                  onChange={e => setCardName(e.target.value)}
                  disabled={payProcessing}
                />
              </div>
              <div>
                <label className="label">Card Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 4111 2222 3333 4444"
                  className="input font-mono"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  disabled={payProcessing}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Expiry Date</label>
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    className="input font-mono"
                    value={cardExpiry}
                    onChange={handleCardExpiryChange}
                    disabled={payProcessing}
                  />
                </div>
                <div>
                  <label className="label">CVC</label>
                  <input
                    type="password"
                    required
                    placeholder="123"
                    className="input font-mono"
                    value={cardCvc}
                    onChange={handleCardCvcChange}
                    disabled={payProcessing}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" disabled={payProcessing} onClick={() => setCheckoutModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={payProcessing} className="btn-primary min-w-36 justify-center">
                  {payProcessing ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    `Pay $${selectedBillForPay.total - selectedBillForPay.paid}`
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
