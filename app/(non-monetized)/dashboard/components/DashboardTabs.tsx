"use client";

import Link from "@/components/InternalLink";
import { usePathname } from "next/navigation";

export function DashboardTabs() {
  const path = usePathname().replace(/\/$/, "");
  return (
    <nav aria-label="ダッシュボード" className="grid grid-cols-4 gap-1 rounded-xl bg-slate-500/10 p-1">
      {["Overview", "GCP", "Cloudflare", "OCI"].map(label => {
        const href = label === "Overview" ? "/dashboard" : "/dashboard/" + label.toLowerCase();
        const active = path === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={"rounded-lg py-2.5 text-center text-[11px] sm:text-sm font-bold focus-visible:outline-2 " +
              (active ? "bg-indigo-600 text-white shadow-sm" : "hover:bg-slate-500/15")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
