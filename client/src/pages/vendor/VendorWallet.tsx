import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { formatPrice } from '../../utils/format';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

export default function VendorWallet() {
  const queryClient = useQueryClient();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [form, setForm] = useState({ amount: '', accountName: '', accountNumber: '', ifsc: '', bankName: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['vendor-dashboard'],
    queryFn: async () => (await api.get('/vendor/dashboard')).data.data,
  });

  const wallet = data?.wallet;

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/vendor/withdraw', {
      amount: Number(form.amount),
      bankDetails: {
        accountName: form.accountName,
        accountNumber: form.accountNumber,
        ifsc: form.ifsc,
        bankName: form.bankName,
      },
    });
    toast.success('Withdrawal requested');
    setShowWithdraw(false);
    queryClient.invalidateQueries({ queryKey: ['vendor-dashboard'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Wallet</h1>

      <div className="grid sm:grid-cols-3 sv-grid-cards mb-8">
        <div className="sv-card">
          <p className="text-sm text-gray-500">Available Balance</p>
          <p className="text-3xl font-bold text-primary mt-1">{formatPrice(wallet?.balance || 0)}</p>
        </div>
        <div className="sv-card">
          <p className="text-sm text-gray-500">Total Earnings</p>
          <p className="text-2xl font-bold mt-1">{formatPrice(wallet?.totalEarnings || 0)}</p>
        </div>
        <div className="sv-card">
          <p className="text-sm text-gray-500">Total Withdrawn</p>
          <p className="text-2xl font-bold mt-1">{formatPrice(wallet?.totalWithdrawn || 0)}</p>
        </div>
      </div>

      <Button onClick={() => setShowWithdraw(!showWithdraw)} className="mb-6">
        {showWithdraw ? 'Cancel' : 'Request Withdrawal'}
      </Button>

      {showWithdraw && (
        <form onSubmit={handleWithdraw} className="sv-card mb-8 grid sm:grid-cols-2 sv-grid-sm max-w-lg">
          <Input label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Input label="Account Name" value={form.accountName} onChange={(e) => setForm({ ...form, accountName: e.target.value })} required />
          <Input label="Account Number" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} required />
          <Input label="IFSC" value={form.ifsc} onChange={(e) => setForm({ ...form, ifsc: e.target.value })} required />
          <Input label="Bank Name" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className="sm:col-span-2" required />
          <Button type="submit" className="sm:col-span-2">Submit Request</Button>
        </form>
      )}

      <h2 className="font-semibold mb-4">Recent Transactions</h2>
      <div className="space-y-2">
        {wallet?.transactions?.slice(0, 10).map((t: { type: string; amount: number; description: string; date: string }, i: number) => (
          <div key={i} className="bg-white p-4 rounded-xl border flex justify-between items-center">
            <div>
              <p className="text-sm font-medium">{t.description}</p>
              <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
            </div>
            <span className={`font-bold ${t.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>
              {t.type === 'credit' ? '+' : '-'}{formatPrice(t.amount)}
            </span>
          </div>
        ))}
      </div>

      {wallet?.withdrawalRequests?.length > 0 && (
        <>
          <h2 className="font-semibold mt-8 mb-4">Withdrawal Requests</h2>
          <div className="space-y-2">
            {wallet.withdrawalRequests.map((r: { amount: number; status: string; requestedAt: string }, i: number) => (
              <div key={i} className="bg-white p-4 rounded-xl border flex justify-between items-center">
                <div>
                  <p className="font-medium">{formatPrice(r.amount)}</p>
                  <p className="text-xs text-gray-400">{new Date(r.requestedAt).toLocaleDateString()}</p>
                </div>
                <Badge variant={r.status === 'pending' ? 'warning' : r.status === 'paid' ? 'success' : 'info'}>{r.status}</Badge>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
