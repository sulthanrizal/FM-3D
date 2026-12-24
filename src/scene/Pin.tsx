import { Html } from '@react-three/drei'
import {
  AirVent, BatteryCharging, Cctv, Fingerprint, Fuel, Lamp, Package, Presentation, Printer, Projector, Server, Speaker, Tv, Vault, Video,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { Asset, AssetStatus } from '../data/types'
import type { V3 } from './kit'

const ICONS: Record<string, LucideIcon> = {
  AC: AirVent, Proyektor: Projector, 'Smart TV': Tv, Printer, CCTV: Cctv, Lampu: Lamp, Server, UPS: BatteryCharging,
  Genset: Fuel, Audio: Speaker, Konferensi: Video, Keamanan: Fingerprint, Furniture: Presentation,
}
export const assetIcon = (a: Pick<Asset, 'category' | 'name'>): LucideIcon =>
  /brankas/i.test(a.name) ? Vault : ICONS[a.category] ?? Package

export function Pin({ pos, status, label, sub, onClick, icon: Icon, active }: {
  pos: V3; status: AssetStatus | null; label?: string; sub?: ReactNode; onClick(): void; icon?: LucideIcon; active?: boolean
}) {
  return (
    <Html position={pos} center zIndexRange={[20, 1]} style={{ pointerEvents: 'none' }}>
      <button type="button" className="pin" data-status={status ?? 'kosong'} data-active={active || undefined}
        aria-label={`${label ?? ''} ${typeof sub === 'string' ? sub : ''}`} onClick={onClick}>
        {Icon ? <span className="pin-dot"><Icon size={15} strokeWidth={2.2} /></span> : <span className="pin-led" />}
        {label && <span className="pin-text">{label}{sub && <small>{sub}</small>}</span>}
      </button>
    </Html>
  )
}
