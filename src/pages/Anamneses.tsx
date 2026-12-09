import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ban, CheckCircle2, ClipboardList, Copy, Link2, MessageCircle, Plus, Search } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Modal from '../components/ui/Modal'
import { anamnesisForms } from '../components/PatientAnamnesis'
import { api } from '../services/api'
import type { AnamnesisFormType } from '../utils/anamnesis'

type AnamnesisLink = {
  id: string
  patientId: string | null
  patientName: string
  formType: AnamnesisFormType
  status: 'pending' | 'submitted' | 'revoked'
  createdAt: string
  expiresAt: string
  submittedAt: string | null
  signerName: string | null
  signatureImage: string | null
  answers: Record<string, string> | null
}

const formTypes: AnamnesisFormType[] = ['geral', 'corporal', 'criolipolise', 'facial']

export default function Anamneses() {
  const { patients } = useData()
  const [links, setLinks] = useState<AnamnesisLink[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [patientId, setPatientId] = useState('')
  const [patientName, setPatientName] = useState('')
  const [formType, setFormType] = useState<AnamnesisFormType>('geral')
  const [search, setSearch] = useState('')
  const [generatedLink, setGeneratedLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selectedRecord, setSelectedRecord] = useState<AnamnesisLink | null>(null)

  const loadLinks = useCallback(async () => {
    const records = await api.patientAnamnesis.listAll()
    setLinks(records)
    return records
  }, [])

  useEffect(() => {
    loadLinks().catch(() => setError('Não foi possível carregar as anamneses. Verifique a conexão com a API.'))
      .finally(() => setLoading(false))
  }, [loadLinks])

  const filteredLinks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR')
    if (!query) return links
    return links.filter((link) =>
      link.patientName.toLocaleLowerCase('pt-BR').includes(query)
      || anamnesisForms[link.formType].title.toLocaleLowerCase('pt-BR').includes(query)
      || link.status.includes(query),
    )
  }, [links, search])

  const openNew = () => {
    setPatientId('')
    setPatientName('')
    setFormType('geral')
    setError('')
    setGeneratedLink('')
    setModalOpen(true)
  }

  const createLink = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const result = await api.patientAnamnesis.createLink({
        patientId: patientId || undefined,
        patientName: patientId ? undefined : patientName,
        formType,
      })
      if (!/^[a-f0-9]{64}$/.test(result.token)) throw new Error('A API retornou um token malformado.')
      const currentLinks = await loadLinks()
      const savedLink = currentLinks.find((link) => link.id === result.id)
      if (!savedLink) throw new Error('A API respondeu, mas o convite não aparece salvo na lista. Atualize a tela e tente novamente.')
      if (savedLink.status !== 'pending') throw new Error(`O convite foi salvo, mas está com status ${savedLink.status}. Gere um novo link.`)
      try {
        await api.publicAnamnesis.get(result.token)
      } catch {
        throw new Error('O convite foi salvo como pendente, mas o backend não reconheceu o token público. Gere outro link e use o mais recente da lista.')
      }
      setGeneratedLink(`${window.location.origin}/anamnese/${result.token}`)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : ''
      setError(message.includes('404')
        ? 'O backend publicado ainda não tem a rota de anamneses. Atualize o serviço do Render.'
        : message === 'Failed to fetch'
          ? 'A conexão com a API foi bloqueada. Confira ALLOWED_ORIGINS no Render.'
          : message || 'Não foi possível criar o link. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(generatedLink)
    setCopied(true)
  }

  const revokeLink = async (linkId: string) => {
    try {
      await api.patientAnamnesis.revokeLink(linkId)
      setLinks((current) => current.map((link) => link.id === linkId ? { ...link, status: 'revoked' } : link))
    } catch {
      setError('Não foi possível revogar o link. Atualize a lista e tente novamente.')
    }
  }

  const selectedPatient = patients.find((patient) => patient.id === patientId)
  const whatsappUrl = generatedLink && selectedPatient?.phone
    ? `https://wa.me/${selectedPatient.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Preencha e assine sua ficha da Mitta Clínica Estética neste link: ${generatedLink}`)}`
    : ''

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Anamnese</h1>
          <p className="mt-1 text-sm text-gray-500">Crie links para preenchimento e assinatura online.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" /> Nova anamnese
        </button>
      </div>

      {error && !modalOpen && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por paciente, formulário ou status..." className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400" />
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
          <ClipboardList className="h-5 w-5 text-brand-gold" />
          <h2 className="font-semibold text-gray-900">Fichas e convites</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{links.length}</span>
        </div>
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-gray-500">Carregando anamneses...</p>
        ) : filteredLinks.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">{search ? 'Nenhuma ficha encontrada.' : 'Nenhuma anamnese criada ainda.'}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredLinks.map((link) => (
              <article key={link.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {link.signatureImage ? <img src={link.signatureImage} alt={`Assinatura de ${link.signerName || link.patientName}`} className="h-11 w-24 shrink-0 rounded border border-gray-200 bg-white object-contain" /> : <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700"><ClipboardList className="h-5 w-5" /></div>}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{link.patientName}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{anamnesisForms[link.formType].title}{link.patientId ? ' · Paciente cadastrado' : ' · Sem vínculo cadastral'}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                      {link.status === 'submitted' ? <><CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> Assinada por {link.signerName} em {new Date(link.submittedAt || '').toLocaleString('pt-BR')}</> : link.status === 'pending' ? `Pendente até ${new Date(link.expiresAt).toLocaleDateString('pt-BR')}` : 'Link revogado ou expirado'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {link.status === 'submitted' && <button type="button" onClick={() => setSelectedRecord(link)} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-gold hover:bg-amber-50">Ver ficha</button>}
                  {link.status === 'pending' && <button type="button" onClick={() => revokeLink(link.id)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-gray-600 hover:bg-red-50 hover:text-red-600"><Ban className="h-3.5 w-3.5" /> Revogar</button>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nova anamnese" maxWidth="max-w-xl">
        <form onSubmit={createLink} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Tipo de formulário</label>
            <select value={formType} onChange={(event) => setFormType(event.target.value as AnamnesisFormType)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400">
              {formTypes.map((type) => <option key={type} value={type}>{anamnesisForms[type].title}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Vincular a paciente cadastrado (opcional)</label>
            <select value={patientId} onChange={(event) => setPatientId(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400">
              <option value="">Somente nome, sem vínculo</option>
              {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}
            </select>
          </div>
          {!patientId && <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Nome da paciente</label>
            <input required minLength={2} maxLength={160} value={patientName} onChange={(event) => setPatientName(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400" />
          </div>}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {generatedLink ? <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-medium text-green-800">Link pronto. Envie para a cliente preencher e assinar.</p>
            <input readOnly value={generatedLink} className="w-full rounded-lg border border-green-200 bg-white px-3 py-2 text-xs text-gray-700" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700"><Copy className="h-4 w-4" /> {copied ? 'Copiado' : 'Copiar link'}</button>
              {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
              <span className="inline-flex items-center gap-1 text-xs text-gray-500"><Link2 className="h-3.5 w-3.5" /> Válido por 7 dias e uso único</span>
            </div>
          </div> : <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700">Cancelar</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-medium text-white disabled:opacity-60"><Link2 className="h-4 w-4" /> {saving ? 'Gerando...' : 'Gerar link'}</button>
          </div>}
        </form>
      </Modal>

      <Modal open={selectedRecord !== null} onClose={() => setSelectedRecord(null)} title="Ficha assinada" maxWidth="max-w-3xl">
        {selectedRecord && <div className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{selectedRecord.patientName}</h2>
            <p className="text-sm text-gray-500">{anamnesisForms[selectedRecord.formType].title} · Assinada por {selectedRecord.signerName} em {new Date(selectedRecord.submittedAt || '').toLocaleString('pt-BR')}</p>
          </div>
          {anamnesisForms[selectedRecord.formType].groups.map((group) => {
            const filledFields = group.fields.filter((field) => selectedRecord.answers?.[field.id])
            if (filledFields.length === 0) return null
            return <section key={group.title}>
              <h3 className="mb-2 border-b border-gray-100 pb-2 text-sm font-semibold text-gray-800">{group.title}</h3>
              <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
                {filledFields.map((field) => <div key={field.id}>
                  <dt className="text-xs font-medium text-gray-500">{field.label}</dt>
                  <dd className="whitespace-pre-wrap text-sm text-gray-900">{selectedRecord.answers?.[field.id]}</dd>
                </div>)}
              </dl>
            </section>
          })}
          {selectedRecord.signatureImage && <div>
            <p className="mb-2 text-xs font-medium text-gray-500">Assinatura</p>
            <img src={selectedRecord.signatureImage} alt={`Assinatura de ${selectedRecord.signerName || selectedRecord.patientName}`} className="h-24 w-64 rounded border border-gray-200 bg-white object-contain" />
          </div>}
        </div>}
      </Modal>
    </div>
  )
}