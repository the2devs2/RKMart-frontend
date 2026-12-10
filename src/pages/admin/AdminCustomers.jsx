import React from 'react';
import { useGetCustomersQuery } from '../../store/api/shopApi';
import { formatINR, formatDateTime } from '../../utils/catalog';
import { Spinner, Empty } from './ui';

export default function AdminCustomers() {
  const { data: users = [], isLoading } = useGetCustomersQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-gray-900">Customers</h1>
      {isLoading ? <Spinner /> : users.length === 0 ? <Empty>No customers have signed up yet.</Empty> : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr><th className="text-left p-3">Name</th><th className="text-left p-3">Phone</th><th className="text-left p-3">Joined</th><th className="text-right p-3">Orders</th><th className="text-right p-3">Delivered spend</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-semibold text-gray-900">{u.name || '—'}</td>
                  <td className="p-3"><a href={`tel:${u.phone}`} className="text-rkmart-700">{u.phone}</a></td>
                  <td className="p-3 text-gray-500">{formatDateTime(u.created_at)}</td>
                  <td className="p-3 text-right">{u.order_count}</td>
                  <td className="p-3 text-right font-semibold">{formatINR(u.total_spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
