"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { api } from "@/lib/client-api";
import { Badge, Empty, Loading, PageHeader, Pager } from "./ui";
import { useToast } from "./AdminShell";
import { formatPrice, formatDate } from "@/lib/utils";

export default function CustomersTable({ symbol }) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await api(`/api/admin/customers?${new URLSearchParams({ page, ...(q && { q }) })}`);
      setData(result);
      setLoadError("");
    } catch (error) {
      setData(null);
      setLoadError(error.message || "Customers could not be loaded.");
      toast(error.message, "error");
    }
  }, [q, page, toast]);

  useEffect(() => {
    const timer = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, q]);

  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.total ?? 0} customers` : ""} />
      <div className="relative mb-5 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" />
        <input value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="Search name, email or phone" className="w-full rounded border border-beige bg-white py-2 pl-9 pr-3 text-sm" aria-label="Search customers" />
      </div>
      <div className="admin-card overflow-x-auto">
        {!data && !loadError ? <Loading /> : loadError ? (
          <div className="px-5 py-12 text-center">
            <p className="font-medium">Customers could not be loaded.</p>
            <p className="mt-2 text-sm text-taupe">{loadError}</p>
            <button type="button" onClick={load} className="btn btn-outline mt-4 !min-h-10">Try again</button>
          </div>
        ) : data.items.length === 0 ? <Empty>No customers found.</Empty> : (
          <table className="w-full min-w-[680px]">
            <thead><tr><th className="admin-th">Customer</th><th className="admin-th">Joined</th><th className="admin-th">Orders</th><th className="admin-th">Spent</th><th className="admin-th">Status</th></tr></thead>
            <tbody>{data.items.map((customer) => (
              <tr key={customer._id}>
                <td className="admin-td"><Link href={`/admin/customers/${customer._id}`} className="font-medium hover:underline">{customer.name}</Link><div className="text-xs text-taupe">{customer.email}</div></td>
                <td className="admin-td">{formatDate(customer.createdAt)}</td>
                <td className="admin-td">{customer.orders}</td>
                <td className="admin-td">{formatPrice(customer.spent, symbol)}</td>
                <td className="admin-td"><Badge value={customer.isGuest ? "guest" : customer.status} label={customer.isGuest ? "Guest" : customer.status} /></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page || 1} pages={data.pages} onPage={setPage} />}
    </>
  );
}
