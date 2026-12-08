"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileNav } from "./MobileNav";
import { CommandPalette } from "./CommandPalette";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Close the mobile drawer whenever a route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // The provider broadcasts Ctrl/Cmd+K through a window event.
  useEffect(() => {
    const openCommand = () => setCommandOpen(true);
    window.addEventListener("forge:command", openCommand);
    return () => window.removeEventListener("forge:command", openCommand);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Keep the page behind the mobile drawer still while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  // On desktop the topbar button folds the sidebar to an icon rail; on
  // narrow screens the same button opens the drawer instead.
  const toggleNavigation = () => {
    if (window.matchMedia("(max-width: 980px)").matches) {
      setMenuOpen((open) => !open);
      return;
    }
    setMenuOpen(false);
    setSidebarCollapsed((collapsed) => !collapsed);
  };

  return (
    <div className={`app-frame${sidebarCollapsed ? " sidebar-collapsed" : ""}`}>
      <Sidebar
        open={menuOpen}
        collapsed={sidebarCollapsed}
        onNavigate={() => setMenuOpen(false)}
      />
      {menuOpen ? <div className="sidebar-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} /> : null}
      <div className="main-column">
        <Topbar
          menuOpen={menuOpen}
          sidebarCollapsed={sidebarCollapsed}
          onToggleNavigation={toggleNavigation}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main id="main-content" className="page">
          {children}
        </main>
      </div>
      <MobileNav />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
