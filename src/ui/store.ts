import { create } from 'zustand'

export interface Field {
  name: string
  label: string
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea'
  options?: { value: string; label: string }[]
  value?: string | number
  min?: number
  max?: number
  optional?: boolean
}
export type Dialog =
  | { kind: 'form'; title: string; submit: string; fields: Field[]; onSubmit(v: Record<string, string>): void }
  | { kind: 'confirm'; title: string; body: string; submit: string; onSubmit(): void }

export const useDialog = create<{ dialog: Dialog | null; toast: string | null; open(d: Dialog): void; close(): void; say(t: string): void }>()((set) => ({
  dialog: null,
  toast: null,
  open: (dialog) => set({ dialog }),
  close: () => set({ dialog: null }),
  say(toast) {
    set({ toast })
    setTimeout(() => set((s) => (s.toast === toast ? { toast: null } : s)), 3500)
  },
}))
