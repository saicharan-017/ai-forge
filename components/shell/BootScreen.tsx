"use client";

import { Flame } from "lucide-react";

export function BootScreen() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="boot-inner">
        <div className="brand-mark boot-mark">
          <Flame size={24} />
        </div>
        <div className="boot-copy">
          <strong>AI FORGE</strong>
          <span>Opening your local workspace</span>
        </div>
      </div>
    </div>
  );
}
