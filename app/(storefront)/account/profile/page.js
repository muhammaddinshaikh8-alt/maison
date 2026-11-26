import { requireAccountUser } from "@/lib/account";
import { ProfileForm, PasswordForm } from "@/components/storefront/ProfileForms";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireAccountUser();
  return (
    <div className="space-y-14">
      <section><h2 className="mb-6 text-3xl">Personal information</h2><ProfileForm user={user} /></section>
      <section><h2 className="mb-6 text-3xl">Change password</h2><PasswordForm /></section>
    </div>
  );
}
