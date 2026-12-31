"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon } from "@/components/icons";
import { api } from "@/lib/api";
import { setSession } from "@/lib/auth";
import { User } from "@/lib/types";

const DEMO = { email: "adelia@example.com", password: "password123" };

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api<{ access_token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(res.access_token, res.user.name);
      router.replace("/");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-brand text-white"><CheckIcon className="size-6" /></span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Masuk ke Task Manager</h1>
          <p className="mt-1.5 text-sm text-muted">Kelola task tim dan tanya AI tentang progresnya.</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" autoComplete="email" className="input" placeholder="nama@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? "Masuk..." : "Masuk"}</button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-brand-soft px-4 py-3 text-[13px]">
          <span className="text-ink">Akun demo: {DEMO.email}</span>
          <button
            type="button"
            className="shrink-0 font-semibold text-brand-strong hover:underline focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"
            onClick={() => {
              setEmail(DEMO.email);
              setPassword(DEMO.password);
            }}
          >
            Pakai akun demo
          </button>
        </div>
      </div>
    </main>
  );
}
