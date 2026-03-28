import React from 'react'
import clsx from 'clsx'

// ─── StatCard ────────────────────────────────────────────────────────────────
interface StatCardProps {
  icon: string
  label: string
  value: string | number
  change?: string
  up?: boolean
  className?: string
}
export function StatCard({ icon, label, value, change, up, className }: StatCardProps) {
  return (
    <div className={clsx('stat-card', className)}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {change && (
          <div className={clsx('stat-change', up ? 'up' : 'down')}>
            <span>{up ? '↑' : '↓'}</span>
            <span>{change}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Card ────────────────────────────────────────────────────────────────────
interface CardProps {
  title?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}
export function Card({ title, action, children, className, style }: CardProps) {
  return (
    <div className={clsx('card', className)} style={style}>
      {(title || action) && (
        <div className="card-header">
          {title && <span className="card-title">{title}</span>}
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

// ─── Button ──────────────────────────────────────────────────────────────────
type BtnVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'outline'
type BtnSize = 'sm' | 'md' | 'lg' | 'icon'

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: BtnSize
  loading?: boolean
}
export function Btn({
  variant = 'primary', size = 'md', loading, children, className, disabled, ...props
}: BtnProps) {
  return (
    <button
      className={clsx('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : children}
    </button>
  )
}

// ─── Input ───────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="form-group" style={{ marginBottom: 0 }}>
      {label && <label className="form-label">{label}</label>}
      <input ref={ref} className={clsx('input', className)} {...props} />
      {error && <span style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: 4, display: 'block' }}>{error}</span>}
    </div>
  )
)
Input.displayName = 'Input'

// ─── Select ──────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
}
export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      {label && <label className="form-label">{label}</label>}
      <select className={clsx('input', className)} {...props}>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

// ─── Badge ───────────────────────────────────────────────────────────────────
type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted'
interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}
export function Badge({ variant = 'primary', children, className, style }: BadgeProps) {
  return (
    <span className={clsx('badge', `badge-${variant}`, className)} style={style}>
      {children}
    </span>
  )
}

// ─── ProgressRow ─────────────────────────────────────────────────────────────
interface ProgressRowProps {
  label: string
  value: number
  max?: number
  color?: string
  suffix?: string
}
export function ProgressRow({ label, value, max = 100, color, suffix = '%' }: ProgressRowProps) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="progress-row">
      <div className="progress-header">
        <span>{label}</span>
        <span className="mono" style={{ color: 'var(--accent)' }}>
          {value}{suffix}
        </span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: color || 'var(--accent)' }}
        />
      </div>
    </div>
  )
}

// ─── SearchBar ───────────────────────────────────────────────────────────────
interface SearchBarProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  style?: React.CSSProperties
}
export function SearchBar({ value, onChange, placeholder = 'بحث...', className, style }: SearchBarProps) {
  return (
    <div className={clsx('search-bar', className)} style={style}>
      <span className="search-icon">🔍</span>
      <input
        className="input"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

// ─── EmptyState ──────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: string
  text?: string
  action?: React.ReactNode
}
export function EmptyState({ icon = '📭', text = 'لا توجد بيانات', action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-text">{text}</div>
      {action}
    </div>
  )
}

// ─── Modal ───────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
  maxWidth?: number
}
export function Modal({ open, onClose, title, children, footer, maxWidth = 540 }: ModalProps) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth }}>
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <span className="modal-title">{title}</span>
            <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
          </div>
        )}
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Chip ────────────────────────────────────────────────────────────────────
interface ChipProps {
  label: string
  active?: boolean
  onClick?: () => void
}
export function Chip({ label, active, onClick }: ChipProps) {
  return (
    <button className={clsx('chip', active && 'active')} onClick={onClick}>
      {label}
    </button>
  )
}

// ─── Avatar ──────────────────────────────────────────────────────────────────
interface AvatarProps {
  name: string
  onClick?: () => void
  size?: number
}
export function Avatar({ name, onClick, size = 36 }: AvatarProps) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('')
  return (
    <div
      className="avatar"
      onClick={onClick}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      title={name}
    >
      {initials}
    </div>
  )
}

// ─── SectionHeader ───────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string
  action?: React.ReactNode
  children?: React.ReactNode
}
export function SectionHeader({ title, action, children }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <h2 className="section-title">{title}</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {children}
        {action}
      </div>
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
interface SkeletonProps {
  width?: string | number
  height?: string | number
  radius?: number
  style?: React.CSSProperties
}
const SKEL_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, var(--s3) 25%, var(--s2) 50%, var(--s3) 75%)',
  backgroundSize: '200% 100%',
  animation: 'skeleton-shimmer 1.4s ease-in-out infinite',
  borderRadius: 6,
}
// Inject keyframes once
if (typeof document !== 'undefined' && !document.getElementById('skel-kf')) {
  const s = document.createElement('style')
  s.id = 'skel-kf'
  s.textContent = '@keyframes skeleton-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}'
  document.head.appendChild(s)
}
export function Skeleton({ width = '100%', height = 16, radius, style }: SkeletonProps) {
  return <div style={{ ...SKEL_STYLE, width, height, borderRadius: radius ?? 6, ...style }} />
}
export function SkeletonCard() {
  return (
    <div style={{ background: 'var(--s2)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Skeleton height={18} width="60%" />
      <Skeleton height={36} width="40%" />
      <Skeleton height={12} width="30%" />
    </div>
  )
}
export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 8 }}>
      <Skeleton height={14} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display: 'flex', gap: 12 }}>
          <Skeleton height={14} width="20%" />
          <Skeleton height={14} width="30%" />
          <Skeleton height={14} width="15%" />
          <Skeleton height={14} width="20%" />
        </div>
      ))}
    </div>
  )
}
