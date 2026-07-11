import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { FiPrinter, FiDollarSign, FiCheck, FiChevronDown, FiChevronUp, FiPlus } from 'react-icons/fi';
import { billingAPI } from '../../services/api';

const STATUS_STYLE = {
  paid: 'badge-green',
  unpaid: 'badge-red',
  partial: 'badge-yellow',
};

function BillDetail({ bill, onMarkPaid, onClose }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><span className="text-slate-400">Invoice No:</span> <strong>{bill.invoiceNo}</strong></div>
        <div><span className="text-slate-400">Date:</span> <strong>{bill.date}</strong></div>
        <div><span className="text-slate-400">Patient:</span> <strong>{bill.patientName}</strong></div>
        <div><span className="text-slate-400">Method:</span> <strong>{bill.method || 'Not paid'}</strong></div>
      </div>
      <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800">
            <tr>
              <th className="text-left px-4 py-2 text-slate-500 text-xs font-semibold uppercase">Description</th>
              <th className="text-right px-4 py-2 text-slate-500 text-xs font-semibold uppercase">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, i) => (
              <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{item.description}</td>
                <td className="px-4 py-2 text-right font-semibold text-slate-700 dark:text-slate-300">${item.amount}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              <td className="px-4 py-2 font-bold text-slate-800 dark:text-white">Total</td>
              <td className="px-4 py-2 text-right font-bold text-slate-800 dark:text-white">${bill.total}</td>
            </tr>
            <tr className="border-t border-slate-100 dark:border-slate-700">
              <td className="px-4 py-2 text-slate-500 text-sm">Paid</td>
              <td className="px-4 py-2 text-right text-emerald-600 font-bold">${bill.paid}</td>
            </tr>
            <tr className="border-t border-slate-100 dark:border-slate-700">
              <td className="px-4 py-2 text-slate-500 text-sm">Outstanding</td>
              <td className="px-4 py-2 text-right text-red-500 font-bold">${bill.total - bill.paid}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex justify-between items-center pt-2">
        <button className="btn-secondary flex items-center gap-2" onClick={() => window.print()}>
          <FiPrinter className="w-4 h-4" /> Print Invoice
        </button>
        {bill.status !== 'paid' && (
          <button className="btn-success flex items-center gap-2" onClick={() => onMarkPaid(bill.id)}>
            <FiCheck className="w-4 h-4" /> Mark as Paid
          </button>
        )}
      </div>
    </div>
  );
}

export default function BillingManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBill, setSelectedBill] = useState(null);

  const loadBills = async () => {
    setLoading(true);
    try {
      const data = await billingAPI.getAll();
      setBills(data);
    } catch (err) {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const filtered = filterStatus === 'all' ? bills : bills.filter(b => b.status === filterStatus);

  const totalRevenue = bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.paid, 0);
  const totalOutstanding = bills.reduce((s, b) => s + (b.total - b.paid), 0);
  const unpaidCount = bills.filter(b => b.status !== 'paid').length;

  const handleMarkPaid = async (id) => {
    try {
      const res = await billingAPI.pay(id, { method: 'Cash', amount: null });
      toast.success('Bill marked as paid');
      loadBills();
      // Keep detail pane update
      setSelectedBill(prev => prev ? { ...prev, status: 'paid', paid: prev.total } : null);
    } catch (err) {
      toast.error('Payment processing failed');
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
          <h1 className="page-title">Billing Management</h1>
          <p className="page-subtitle">Manage patient invoices, track payments, and generate billing reports.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <FiPlus /> Create Invoice
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <FiDollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Collected</p>
            <p className="text-xl font-bold text-slate-800 dark:text-white">${totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <FiDollarSign className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Outstanding Amount</p>
            <p className="text-xl font-bold text-slate-800 dark:text-white">${totalOutstanding.toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
            <FiDollarSign className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Unpaid Invoices</p>
            <p className="text-xl font-bold text-slate-800 dark:text-white">{unpaidCount}</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[['all', 'All Invoices'], ['paid', 'Paid'], ['unpaid', 'Unpaid'], ['partial', 'Partial']].map(([val, label]) => (
          <button key={val} onClick={() => setFilterStatus(val)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${filterStatus === val ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Bill Cards */}
      <div className="space-y-3">
        {filtered.map(bill => (
          <div key={bill.id} className="card overflow-hidden">
            <div className="p-4 flex flex-wrap items-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors" onClick={() => setSelectedBill(selectedBill?.id === bill.id ? null : bill)}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-bold text-slate-800 dark:text-white text-sm">{bill.invoiceNo}</span>
                  <span className={`badge text-xs ${STATUS_STYLE[bill.status]}`}>{bill.status}</span>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">{bill.patientName} · {bill.date}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-800 dark:text-white">${bill.total}</p>
                <p className="text-xs text-slate-400">Paid: <span className="text-emerald-600 font-semibold">${bill.paid}</span></p>
              </div>
              {selectedBill?.id === bill.id ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
            </div>

            {selectedBill?.id === bill.id && (
              <div className="border-t border-slate-100 dark:border-slate-700 p-4 bg-slate-50/50 dark:bg-slate-800/30">
                <BillDetail bill={bill} onMarkPaid={handleMarkPaid} onClose={() => setSelectedBill(null)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
