import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/services/settings";
export const metadata = { title: "Settings" };
export default async function Page() { return <SettingsForm initial={await getSettings()} />; }
