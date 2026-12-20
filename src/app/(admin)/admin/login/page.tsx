import { LoginForm } from "@/components/admin/login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <main className="login">
      <div className="card w-full max-w-[420px]">
        <div className="logo" style={{ marginInlineEnd: 0 }}><i>AW</i><span><b>Admin</b><small>abdulrahmanwali.com</small></span></div>
        <h1 className="text-2xl">Sign in</h1>
        <LoginForm from={from ?? "/admin"} />
      </div>
    </main>
  );
}
