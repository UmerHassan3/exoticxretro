"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/all-accounts", label: "All Accounts" },
  { href: "/new-accounts", label: "New Accounts" },
  { href: "/sold-accounts", label: "Sold Accounts" },
  { href: "/credentials-to-change", label: "Credentials to Change" },
  { href: "/number-management", label: "Number Management" },
];

export function Nav() {
  const pathname = usePathname();
  const containerRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(
    null
  );

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLElement>(
        '[data-active="true"]'
      );
      if (!activeEl) {
        setPill(null);
        return;
      }
      setPill({ left: activeEl.offsetLeft, width: activeEl.offsetWidth });
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pathname]);

  return (
    <nav
      ref={containerRef}
      style={{ scrollbarWidth: "none" }}
      className="relative flex min-w-0 flex-1 flex-nowrap gap-1 overflow-x-auto rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900/60 [&::-webkit-scrollbar]:hidden sm:flex-none"
    >
      {pill ? (
        <motion.span
          className="absolute inset-y-1 rounded-md bg-red-600 shadow-sm shadow-red-900/40"
          animate={{ left: pill.left, width: pill.width }}
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      ) : null}
      {links.map((link) => {
        const active = pathname?.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            data-active={active}
            className={cn(
              "relative z-10 shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              active
                ? "text-white"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
