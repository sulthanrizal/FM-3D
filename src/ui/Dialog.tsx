import { useEffect, useRef, type FormEvent } from 'react'
import { useDialog } from './store'

export function DialogHost() {
  const { dialog, toast, close } = useDialog()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (dialog && !ref.current!.open) ref.current!.showModal()
    if (!dialog && ref.current!.open) ref.current!.close()
  }, [dialog])

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!dialog) return
    if (dialog.kind === 'form') {
      const v = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, x]) => [k, String(x).trim()]))
      if (dialog.fields.some((f) => !f.optional && !v[f.name])) return
      dialog.onSubmit(v)
    } else dialog.onSubmit()
    close()
  }
  return (
    <>
      <dialog ref={ref} onClose={close} onClick={(e) => e.target === ref.current && close()}>
        {dialog && (
          <form onSubmit={submit} key={dialog.title}>
            <h2>{dialog.title}</h2>
            {dialog.kind === 'confirm' ? <p>{dialog.body}</p> : dialog.fields.map((f) => (
              <label key={f.name}>
                {f.label}
                {f.type === 'select' ? (
                  <select name={f.name} defaultValue={f.value}>
                    {f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea name={f.name} rows={3} required={!f.optional} defaultValue={f.value} />
                ) : (
                  <input name={f.name} type={f.type ?? 'text'} required={!f.optional} pattern={f.type ? undefined : '.*\\S.*'} min={f.min} max={f.max} defaultValue={f.value} />
                )}
              </label>
            ))}
            <div className="row end">
              <button type="button" className="ghost" onClick={close}>Batal</button>
              <button type="submit" className={dialog.kind === 'confirm' ? 'danger' : 'primary'}>{dialog.submit}</button>
            </div>
          </form>
        )}
      </dialog>
      <div className="toast" role="status" data-show={!!toast || undefined}>{toast}</div>
    </>
  )
}
