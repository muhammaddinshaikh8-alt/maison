import OrdersTable from "@/components/admin/OrdersTable";
import { getSettings } from "@/services/settings";

export const metadata = { title: "Orders" };

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const s = await getSettings();
  const valid = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
  return <OrdersTable symbol={s.currency.symbol} initialStatus={valid.includes(sp.status) ? sp.status : "all"} />;
}
