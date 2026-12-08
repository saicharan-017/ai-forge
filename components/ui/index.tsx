"use client";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  Loader2,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useForge } from "@/lib/store";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function GlassCard({
  children,
  className,
  strong,
  soft,
  as = "section",
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  soft?: boolean;
  as?: "section" | "div" | "article" | "aside";
}) {
  const Tag = as;
  return <Tag className={cn("glass", strong && "glass-strong", soft && "glass-soft", className)}>{children}</Tag>;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  children,
  variant = "secondary",
  size = "md",
  className,
  icon,
  iconRight,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
}) {
  return (
    <button
      type={props.type ?? "button"}
      className={cn("btn", `btn-${variant}`, size !== "md" && `btn-${size}`, className)}
      {...props}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

export function Badge({
  children,
  tone = "default",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: "default" | "violet" | "success" | "warning" | "error" | "info";
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span className={cn("badge", tone !== "default" && `badge-${tone}`, className)}>
      {icon}
      {children}
    </span>
  );
}

export function IconBox({
  children,
  size = "md",
  tone,
  className,
}: {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  tone?: "violet" | "success" | "warning" | "error";
  className?: string;
}) {
  return <span className={cn("icon-box", size !== "md" && size, tone, className)}>{children}</span>;
}

export function ProgressBar({
  value,
  tone,
  size,
  label,
}: {
  value: number;
  tone?: "success" | "warning";
  size?: "thin" | "thick";
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn("progress", tone, size)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Progress"}
    >
      <span style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 92,
  stroke = 7,
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}) {
  const rawId = useId();
  const gradientId = `ring-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#c4b5fd" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} />
        <circle
          className="ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ stroke: `url(#${gradientId})` }}
        />
      </svg>
      <div className="ring-label">
        <strong>{label ?? `${Math.round(clamped)}%`}</strong>
        {sublabel ? <span>{sublabel}</span> : null}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-head">
        <span>{label}</span>
        {icon}
      </div>
      <div className="stat-value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      {hint ? <div className="stat-foot">{hint}</div> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      {icon ? <span className="icon-box">{icon}</span> : null}
      <strong>{title}</strong>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <span className="kbd">{children}</span>;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cn(option.value === value && "active")}
          onClick={() => onChange(option.value)}
          aria-pressed={option.value === value}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  actions?: ReactNode;
  wide?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("button, input, textarea, select")?.focus();
    }, 40);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        className="modal glass glass-strong"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={wide ? { width: "min(760px, 100%)" } : undefined}
      >
        <div className="modal-header">
          <div>
            <h2 id={titleId} style={{ fontSize: "1.08rem" }}>
              {title}
            </h2>
            {description ? <p className="muted" style={{ marginTop: 4, fontSize: "0.8rem" }}>{description}</p> : null}
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        {children}
        {actions ? <div className="modal-actions">{actions}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

export function Spinner({ size = 16, label }: { size?: number; label?: string }) {
  return <Loader2 size={size} className="spin" aria-label={label ?? "Loading"} />;
}

const TOAST_ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  achievement: Sparkles,
};

function ToastItem({ id, tone, title, message }: { id: string; tone: keyof typeof TOAST_ICONS; title: string; message?: string }) {
  const removeToast = useForge((state) => state.removeToast);
  const Icon = TOAST_ICONS[tone] ?? Info;
  useEffect(() => {
    const timer = window.setTimeout(() => removeToast(id), 4600);
    return () => window.clearTimeout(timer);
  }, [id, removeToast]);
  return (
    <div className={cn("toast", tone)} role="status">
      <span className="toast-icon">
        <Icon size={15} />
      </span>
      <div className="toast-copy">
        <strong>{title}</strong>
        {message ? <span>{message}</span> : null}
      </div>
      <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => removeToast(id)} aria-label="Dismiss notification">
        <X size={13} />
      </button>
    </div>
  );
}

export function ToastViewport() {
  const toasts = useForge((state) => state.toasts);
  return (
    <div className="toast-viewport" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "tip" | "warning" | "success";
  title?: string;
  children: ReactNode;
}) {
  const Icon = tone === "warning" ? AlertTriangle : tone === "success" ? CheckCircle2 : tone === "tip" ? Sparkles : Info;
  return (
    <div className={cn("callout", tone)}>
      <Icon size={16} />
      <div className="callout-copy">
        {title ? <strong>{title}</strong> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function CheckLine({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <div className={cn("requirement-row", done && "done")}>
      {done ? <CheckCircle2 size={15} /> : <span style={{ width: 15, height: 15, border: "1px solid var(--border-strong)", borderRadius: 4, flex: "none", marginTop: 1 }} />}
      <span>{children}</span>
    </div>
  );
}

export function Metric({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const pct = max === 100 ? value : Math.round((value / Math.max(1, max)) * 100);
  return (
    <div className="metric">
      <div className="metric-head">
        <span>{label}</span>
        <strong>{value}{max === 100 ? "%" : ""}</strong>
      </div>
      <ProgressBar value={pct} label={label} size="thin" />
    </div>
  );
}

export function colorForPercent(value: number | null): "success" | "warning" | "default" {
  if (value === null) return "default";
  return value >= 70 ? "success" : "warning";
}

export function ScrollHint({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--text-tertiary)" }}>
      {children}
    </div>
  );
}

export { Check, X };
