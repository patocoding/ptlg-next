"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { clearAuth, getStoredUser } from "@/lib/auth/token";
import type { User } from "@/lib/auth/types";

type NavigationItem = {
  label: string;
  href: string;
  description: string;
  icon: ReactNode;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Início",
    href: "/",
    description: "Visão geral",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 10.5 12 3l9 7.5M5 10v10h14V10"
        />
      </svg>
    ),
  },
  {
    label: "Times",
    href: "/teams",
    description: "Equipes cadastradas",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM7 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"
        />
      </svg>
    ),
  },
  {
    label: "Perfil",
    href: "/profile",
    description: "Seu perfil de jogador",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0"
        />
      </svg>
    ),
  },
];

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const sidebarWidth = isCollapsed ? "lg:pl-24" : "lg:pl-72";

  useEffect(() => {
    setCurrentUser(getStoredUser());
  }, [pathname]);

  function closeMobileSidebar() {
    setIsMobileOpen(false);
  }

  function handleLogout() {
    clearAuth();
    setCurrentUser(null);
    closeMobileSidebar();
    router.push("/auth");
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-foreground dark:bg-black">
      <button
        type="button"
        aria-label="Abrir menu"
        onClick={() => setIsMobileOpen(true)}
        className="fixed left-4 top-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900 lg:hidden"
      >
        <span className="h-0.5 w-5 rounded-full bg-current before:block before:h-0.5 before:w-5 before:-translate-y-1.5 before:rounded-full before:bg-current before:content-[''] after:block after:h-0.5 after:w-5 after:translate-y-1 after:rounded-full after:bg-current after:content-['']" />
      </button>

      {isMobileOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-zinc-200 bg-white/95 shadow-xl backdrop-blur transition-[transform,width] duration-300 ease-in-out dark:border-zinc-800 dark:bg-zinc-950/95 lg:translate-x-0 lg:shadow-none ${
          isCollapsed ? "lg:w-24" : "lg:w-72"
        } ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-zinc-200 px-5 dark:border-zinc-800">
          <Link
            href={currentUser ? "/" : "/auth"}
            onClick={closeMobileSidebar}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-foreground font-title text-sm font-bold text-background">
              PL
            </span>
            <span
              className={`overflow-hidden whitespace-nowrap transition-[opacity,width] duration-300 ${
                isCollapsed ? "lg:w-0 lg:opacity-0" : "lg:w-40 lg:opacity-100"
              }`}
            >
              <span className="block font-title text-lg font-semibold tracking-tight">
                {currentUser?.name}
              </span>
              {currentUser ? (
                <span className="block truncate font-subtitle text-sm text-zinc-500 dark:text-zinc-400">
                  {currentUser.email}
                </span>
              ) : (
                <span className="mt-1 inline-flex rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]">
                  Fazer login
                </span>
              )}
            </span>
          </Link>

          <button
            type="button"
            aria-label={isCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900 lg:inline-flex"
          >
            <svg
              aria-hidden="true"
              className={`h-4 w-4 transition-transform duration-300 ${
                isCollapsed ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m15 18-6-6 6-6"
              />
            </svg>
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-2 px-4 py-6">
          {navigationItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileSidebar}
                className={`group flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors ${
                  isActive
                    ? "bg-foreground text-background"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                } ${isCollapsed ? "lg:justify-center" : ""}`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span
                  className={`min-w-0 overflow-hidden whitespace-nowrap transition-[opacity,width] duration-300 ${
                    isCollapsed ? "lg:w-0 lg:opacity-0" : "lg:w-44 lg:opacity-100"
                  }`}
                >
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span
                    className={`block text-xs ${
                      isActive
                        ? "text-background/70"
                        : "text-zinc-500 dark:text-zinc-500"
                    }`}
                  >
                    {item.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        {currentUser && (
          <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={handleLogout}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 ${
                isCollapsed ? "lg:justify-center" : ""
              }`}
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3-3h-9m9 0-3-3m3 3-3 3"
                />
              </svg>
              <span
                className={`overflow-hidden whitespace-nowrap transition-[opacity,width] duration-300 ${
                  isCollapsed ? "lg:w-0 lg:opacity-0" : "lg:w-32 lg:opacity-100"
                }`}
              >
                Sair
              </span>
            </button>
          </div>
        )}
      </aside>

      <main
        className={`min-h-screen min-w-0 overflow-x-hidden transition-[padding] duration-300 ease-in-out ${sidebarWidth}`}
      >
        <div className="min-h-screen min-w-0 px-4 py-20 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
