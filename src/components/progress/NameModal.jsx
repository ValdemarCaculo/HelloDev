import { useState } from 'react'
import { Button, Field, Modal } from '../ui'
import { useProgress } from '../../context/ProgressContext'

export function validateName(v) {
  const t = v.trim()
  if (!t) return 'Escreve um nome para personalizarmos o teu painel.'
  if (t.length < 2) return 'O nome precisa de pelo menos 2 caracteres.'
  if (t.length > 30) return 'Usa no máximo 30 caracteres.'
  if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(t)) return 'Usa apenas letras, espaços, hífen ou apóstrofo.'
  return null
}

export default function NameModal({ open, onClose, onDone, title = 'Como te chamamos?' }) {
  const { state, updateUser } = useProgress()
  const [name, setName] = useState(state.user.name || '')
  const [touched, setTouched] = useState(false)
  const error = touched ? validateName(name) : null

  const submit = (e) => {
    e?.preventDefault()
    setTouched(true)
    if (validateName(name)) return
    updateUser({ name: name.trim() })
    onDone?.()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Agora não
          </Button>
          <Button variant="primary" onClick={submit}>
            Guardar e continuar
          </Button>
        </>
      }
    >
      <form onSubmit={submit} style={{ display: 'grid', gap: 16 }} noValidate>
        <p>O nome fica guardado apenas neste dispositivo e serve para personalizar o teu painel.</p>
        <Field label="Nome" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} error={error} hint="Entre 2 e 30 caracteres." autoComplete="given-name" data-autofocus maxLength={40} />
      </form>
    </Modal>
  )
}
