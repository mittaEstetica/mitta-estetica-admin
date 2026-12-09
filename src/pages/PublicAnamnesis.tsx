import { useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Eraser, FileText } from 'lucide-react'
import { api } from '../services/api'
import type { AnamnesisFormType } from '../utils/anamnesis'
import { anamnesisForms } from '../components/PatientAnamnesis'

interface LinkInfo {
  patientName: string
  formType: AnamnesisFormType
  expiresAt: string
}

interface Props {
  token: string
}

export default function PublicAnamnesis({ token }: Props) {
  const [linkInfo, setLinkInfo] = useState<LinkInfo | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [signerName, setSignerName] = useState('')
  const [consentAccepted, setConsentAccepted] = useState(false)
  const [signatureDrawn, setSignatureDrawn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [submittedAt, setSubmittedAt] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawingRef = useRef(false)

  useEffect(() => {
    api.publicAnamnesis.get(token)
      .then(setLinkInfo)
      .catch((cause: Error) => setError(cause.message || 'Este link não é válido. Solicite um novo à clínica.'))
      .finally(() => setLoading(false))
  }, [token])

  const getCanvasPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    }
  }

  const startDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    event.preventDefault()
    canvas.setPointerCapture(event.pointerId)
    const point = getCanvasPoint(event)
    context.lineWidth = 3
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#202020'
    context.beginPath()
    context.moveTo(point.x, point.y)
    drawingRef.current = true
  }

  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const context = canvasRef.current?.getContext('2d')
    if (!context) return
    event.preventDefault()
    const point = getCanvasPoint(event)
    context.lineTo(point.x, point.y)
    context.stroke()
    setSignatureDrawn(true)
  }

  const stopDrawing = () => { drawingRef.current = false }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height)
    setSignatureDrawn(false)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const signatureImage = canvasRef.current?.toDataURL('image/png')
    if (!signatureDrawn || !signatureImage) {
      setError('Faça sua assinatura no campo indicado antes de enviar.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const result = await api.publicAnamnesis.submit(token, {
        answers,
        signerName,
        signatureImage,
        consentAccepted,
      })
      setSubmittedAt(result.submittedAt)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível enviar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4"><p className="text-sm text-gray-500">Carregando ficha...</p></main>
  }

  if (submittedAt) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
        <section className="w-full max-w-lg rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
          <h1 className="mt-4 text-xl font-semibold text-gray-900">Ficha enviada com sucesso</h1>
          <p className="mt-2 text-sm text-gray-600">Sua anamnese foi registrada e assinada eletronicamente para {linkInfo?.patientName}.</p>
          <p className="mt-4 text-xs text-gray-400">Enviada em {new Date(submittedAt).toLocaleString('pt-BR')}</p>
        </section>
      </main>
    )
  }

  if (!linkInfo) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
        <section className="w-full max-w-lg rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-4 text-xl font-semibold text-gray-900">Link indisponível</h1>
          <p className="mt-2 text-sm text-gray-600">{error || 'Solicite um novo link à clínica.'}</p>
        </section>
      </main>
    )
  }

  const form = anamnesisForms[linkInfo.formType]

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center gap-3 border-b border-amber-200 pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-800"><FileText className="h-5 w-5" /></div>
          <div>
            <p className="text-xs font-medium uppercase text-amber-700">Mitta Clínica Estética</p>
            <h1 className="text-xl font-semibold text-gray-900">{form.title}</h1>
          </div>
        </header>

        <form onSubmit={submit} className="space-y-6">
          <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <p className="text-sm text-gray-600">Ficha de <strong className="text-gray-900">{linkInfo.patientName}</strong></p>
            <p className="mt-1 text-xs text-gray-400">O link expira em {new Date(linkInfo.expiresAt).toLocaleDateString('pt-BR')}.</p>
          </section>

          {form.groups.map((group) => (
            <section key={group.title} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-5 border-b border-gray-100 pb-3 text-base font-semibold text-gray-900">{group.title}</h2>
              <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {group.fields.map((field) => (
                  <div key={field.id} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <label className="mb-2 block text-sm font-medium text-gray-700">{field.label}</label>
                    {field.type === 'choice' ? (
                      <div className="flex flex-wrap gap-x-5 gap-y-3">
                        {field.options?.map((option) => (
                          <label key={option} className="inline-flex min-h-8 items-center gap-2 text-sm text-gray-700">
                            <input type="radio" name={field.id} value={option} checked={answers[field.id] === option} onChange={() => setAnswers((current) => ({ ...current, [field.id]: option }))} className="h-4 w-4 accent-amber-700" />
                            {option}
                          </label>
                        ))}
                      </div>
                    ) : field.type === 'textarea' ? (
                      <textarea rows={3} value={answers[field.id] ?? ''} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" />
                    ) : (
                      <input type="text" value={answers[field.id] ?? ''} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" />
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-4 text-base font-semibold text-gray-900">Assinatura da cliente</h2>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Nome completo</label>
            <input required minLength={3} maxLength={160} value={signerName} onChange={(event) => setSignerName(event.target.value)} className="mb-5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" />
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="text-sm font-medium text-gray-700">Assine no espaço abaixo</label>
              <button type="button" onClick={clearSignature} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800"><Eraser className="h-3.5 w-3.5" /> Limpar</button>
            </div>
            <canvas ref={canvasRef} width={1000} height={260} onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={stopDrawing} onPointerCancel={stopDrawing} className="h-36 w-full touch-none rounded-lg border border-dashed border-gray-300 bg-white sm:h-44" aria-label="Campo para assinatura desenhada" />
            <p className="mt-2 text-xs text-gray-400">A assinatura e o horário do envio ficarão registrados junto à ficha.</p>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg bg-stone-50 p-4 text-sm leading-6 text-gray-700">
              <input required type="checkbox" checked={consentAccepted} onChange={(event) => setConsentAccepted(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-amber-700" />
              <span>Declaro que respondi com informações verdadeiras e que esta assinatura registra o envio desta ficha de anamnese. Estou ciente de que este registro não substitui um termo de consentimento específico para o procedimento.</span>
            </label>
          </section>

          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end pb-8">
            <button type="submit" disabled={saving || !signatureDrawn || !consentAccepted} className="rounded-lg bg-amber-700 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? 'Enviando ficha...' : 'Assinar e enviar ficha'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}