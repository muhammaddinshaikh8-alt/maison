import CustomersTable from "@/components/admin/CustomersTable";
import { getSettings } from "@/services/settings";
export const metadata = { title: "Customers" };
export default async function Page() { return <CustomersTable symbol={(await getSettings()).currency.symbol} />; }
