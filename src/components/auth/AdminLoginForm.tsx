"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

const IVORY_GOLD_BG: React.CSSProperties = {
  backgroundColor: "#BA8B2B",
  backgroundImage: [
    "radial-gradient(ellipse 70% 60% at 18% 12%, rgba(235, 200, 108, 0.72) 0%, transparent 66%)",
    "radial-gradient(ellipse 68% 60% at 88% 84%, rgba(126, 82, 12, 0.62) 0%, transparent 72%)",
    "linear-gradient(145deg, #D9B052 0%, #BD8C2B 52%, #946816 100%)",
  ].join(","),
};

export const AdminLoginForm: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState("admin@lddevelopers.com");
  const [password, setPassword] = useState("DemoSecure@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("role", "admin");

    startTransition(async () => {
      const res = await loginAction(null, formData);
      if (res.success && res.redirectUrl) {
        router.push(res.redirectUrl);
      } else {
        setError(res.error || "Invalid credentials.");
      }
    });
  };

  return (
    <div
      style={IVORY_GOLD_BG}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-5 sm:p-8 text-[#1D2422] selection:bg-[#E67514]/25 selection:text-[#1D2422]"
    >
      {/* Crisp tree on the left with pure white sky; smoothly fades away toward the right and bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[92%]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.52) 64%, rgba(0,0,0,0) 95%)",
          maskImage:
            "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.52) 64%, rgba(0,0,0,0) 95%)",
        }}
      >
        <div
          className="relative h-full w-full"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 78%, rgba(0,0,0,0.38) 94%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 78%, rgba(0,0,0,0.38) 94%, rgba(0,0,0,0) 100%)",
          }}
        >
          <Image
            src="/assets/images/admin-tree-bg.jpg"
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-left-bottom mix-blend-multiply"
          />
        </div>
      </div>

      {/* Bare LD logo mark alone — top-left, transparent background */}
      <Link
        href="/"
        aria-label="LD Home"
        className="absolute left-5 top-5 sm:left-8 sm:top-7 z-20 inline-flex items-center transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E67514] rounded-sm"
      >
        <Image
          src="/assets/brand/ld-mark.webp"
          width={792}
          height={986}
          alt="LD"
          unoptimized
          className="h-14 sm:h-16 w-auto"
        />
      </Link>

      {/* Centered minimal frosted-white login card */}
      <main className="relative z-10 w-full max-w-[380px]">
        <div
          style={{ backgroundColor: "rgba(255, 252, 242, 0.82)" }}
          className="rounded-2xl border border-[#1D2422]/12 backdrop-blur-xl p-7 sm:p-8 shadow-[0_28px_70px_-24px_rgba(40,32,12,0.24)] space-y-6"
        >
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold tracking-tight text-[#1A211F]">
              Admin
            </h1>
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[#E67514]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/35 bg-[#FEE2E2]/80 px-3.5 py-2.5 text-sm text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7571] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                aria-label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl bg-white border border-[#1D2422]/15 focus:border-[#E67514] text-[#1A211F] text-sm pl-10 pr-4 py-3 outline-none transition-colors placeholder:text-[#6B7571]/80"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7571] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl bg-white border border-[#1D2422]/15 focus:border-[#E67514] text-[#1A211F] text-sm pl-10 pr-11 py-3 outline-none transition-colors placeholder:text-[#6B7571]/80"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7571] hover:text-[#1A211F] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="group w-full mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(95deg,#E67514_0%,#C95E09_100%)] hover:brightness-105 active:scale-[0.99] disabled:opacity-60 text-white py-3 text-sm font-semibold shadow-[0_12px_26px_-10px_rgba(230,117,20,0.55)] transition-all cursor-pointer"
            >
              <span>{isPending ? "Signing in…" : "Sign in"}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
