import AuthForm from "@/components/storefront/AuthForm";

export const metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return <div className="container-luxe py-16 md:py-24"><AuthForm mode="forgot" /></div>;
}
