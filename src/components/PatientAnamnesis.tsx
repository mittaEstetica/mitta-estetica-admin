import { useEffect, useState } from 'react'
import { Ban, ClipboardList, Copy, FileText, Link2, MessageCircle, Plus, Save } from 'lucide-react'
import Modal from './ui/Modal'
import type { AnamnesisFormType, AnamnesisSubmission, PatientAnamnesis } from '../utils/anamnesis'
import { api } from '../services/api'

export type AnamnesisField = {
  id: string
  label: string
  type?: 'text' | 'textarea' | 'choice'
  options?: string[]
}

export type AnamnesisGroup = { title: string; fields: AnamnesisField[] }

const yesNo = ['Sim', 'Não']
const alcoholOptions = ['Diário', 'Semanal', 'Eventual', 'Não bebo']
const phototypes = [
  'Tipo I - Pele muito clara',
  'Tipo II - Pele clara',
  'Tipo III - Pele menos clara',
  'Tipo IV - Pele morena clara',
  'Tipo V - Pele morena escura',
  'Tipo VI - Pele negra',
]

export const anamnesisForms: Record<AnamnesisFormType, { title: string; groups: AnamnesisGroup[] }> = {
  geral: {
    title: 'Anamnese geral',
    groups: [
      { title: 'Saúde', fields: [
        { id: 'surgery', label: 'Já fez alguma cirurgia?', type: 'choice', options: yesNo },
        { id: 'surgeryDetails', label: 'Se sim, qual?' },
        { id: 'prosthesis', label: 'Possui prótese metálica?', type: 'choice', options: yesNo },
        { id: 'prosthesisDetails', label: 'Se sim, qual?' },
        { id: 'medication', label: 'Toma algum medicamento?', type: 'choice', options: yesNo },
        { id: 'medicationDetails', label: 'Se sim, qual?' },
        { id: 'allergies', label: 'Possui alergias?', type: 'choice', options: yesNo },
        { id: 'allergyDetails', label: 'Se sim, quais?' },
        { id: 'bloodPressure', label: 'Sabe qual é a sua pressão?', type: 'choice', options: yesNo },
        { id: 'bloodPressureDetails', label: 'Se sim, qual?' },
        { id: 'contraceptive', label: 'Toma anticoncepcional ou tem DIU?', type: 'choice', options: yesNo },
        { id: 'contraceptiveDetails', label: 'Se sim, qual?' },
        { id: 'pregnant', label: 'Está gestante?', type: 'choice', options: yesNo },
        { id: 'liverKidney', label: 'Problemas no fígado ou rim?', type: 'choice', options: yesNo },
        { id: 'smoker', label: 'Você é fumante?', type: 'choice', options: yesNo },
        { id: 'cholesterol', label: 'Colesterol alto?', type: 'choice', options: yesNo },
        { id: 'diabetes', label: 'Tem diabetes?', type: 'choice', options: yesNo },
        { id: 'asthma', label: 'Tem asma?', type: 'choice', options: yesNo },
        { id: 'heartCondition', label: 'Tem problema cardíaco?', type: 'choice', options: yesNo },
        { id: 'pacemaker', label: 'É portadora de marca-passo?', type: 'choice', options: yesNo },
        { id: 'dizziness', label: 'Costuma sentir tontura?', type: 'choice', options: yesNo },
      ] },
      { title: 'Hábitos e histórico estético', fields: [
        { id: 'alcohol', label: 'Uso de álcool', type: 'choice', options: alcoholOptions },
        { id: 'water', label: 'Litros de água por dia' },
        { id: 'exercise', label: 'Pratica atividade física?', type: 'choice', options: yesNo },
        { id: 'exerciseDetails', label: 'Se sim, qual atividade?' },
        { id: 'sleep', label: 'Horas de sono' },
        { id: 'bowel', label: 'Funcionamento do intestino' },
        { id: 'diet', label: 'Como descreve sua alimentação?' },
        { id: 'previousProcedure', label: 'Já realizou procedimento estético?', type: 'choice', options: yesNo },
        { id: 'previousProcedureDetails', label: 'Qual procedimento e há quanto tempo?' },
        { id: 'photoConsent', label: 'Autoriza postagem de fotos?', type: 'choice', options: yesNo },
        { id: 'complaints', label: 'Queixas e observações', type: 'textarea' },
      ] },
    ],
  },
  corporal: {
    title: 'Avaliação corporal',
    groups: [
      { title: 'Avaliação', fields: [
        { id: 'height', label: 'Altura' },
        { id: 'weight', label: 'Peso atual' },
        { id: 'phototype', label: 'Fototipo Fitzpatrick', type: 'choice', options: phototypes },
        { id: 'cellulite', label: 'Celulite? Local', type: 'text' },
        { id: 'stretchMarks', label: 'Estrias? Local', type: 'text' },
        { id: 'skinFlaccidity', label: 'Flacidez de pele? Local', type: 'text' },
        { id: 'varicoseVeins', label: 'Varicoses? Local', type: 'text' },
        { id: 'measurements', label: 'Medidas corporais (peitoral, umbigo, quadril, braços e pernas)', type: 'textarea' },
        { id: 'complaints', label: 'Queixas', type: 'textarea' },
        { id: 'treatment', label: 'Observações e tratamento', type: 'textarea' },
      ] },
    ],
  },
  criolipolise: {
    title: 'Anamnese de criolipólise',
    groups: [
      { title: 'Contraindicações e saúde', fields: [
        { id: 'coldDisease', label: 'Possui doença relacionada ao frio?', type: 'choice', options: yesNo },
        { id: 'coldDiseaseDetails', label: 'Se sim, qual?' },
        { id: 'dermatitis', label: 'Possui dermatite?', type: 'choice', options: yesNo },
        { id: 'pregnant', label: 'Está gestante?', type: 'choice', options: yesNo },
        { id: 'autoimmune', label: 'Possui doença autoimune?', type: 'choice', options: yesNo },
        { id: 'diabetes', label: 'Tem diabetes?', type: 'choice', options: yesNo },
        { id: 'liverKidney', label: 'Problemas no fígado ou rim?', type: 'choice', options: yesNo },
        { id: 'hernia', label: 'Tem algum tipo de hérnia?', type: 'choice', options: yesNo },
        { id: 'herniaDetails', label: 'Se sim, qual?' },
        { id: 'pacemaker', label: 'É portadora de marca-passo?', type: 'choice', options: yesNo },
        { id: 'medication', label: 'Toma algum medicamento?', type: 'choice', options: yesNo },
        { id: 'medicationDetails', label: 'Se sim, qual?' },
        { id: 'smoker', label: 'Você é fumante?', type: 'choice', options: yesNo },
        { id: 'cholesterol', label: 'Colesterol alto?', type: 'choice', options: yesNo },
        { id: 'highBloodPressure', label: 'Pressão alta?', type: 'choice', options: yesNo },
      ] },
      { title: 'Hábitos e autorização', fields: [
        { id: 'alcohol', label: 'Uso de álcool', type: 'choice', options: alcoholOptions },
        { id: 'water', label: 'Litros de água por dia' },
        { id: 'exercise', label: 'Pratica atividade física?', type: 'choice', options: yesNo },
        { id: 'exerciseDetails', label: 'Se sim, qual atividade?' },
        { id: 'sleep', label: 'Horas de sono' },
        { id: 'bowel', label: 'Funcionamento do intestino' },
        { id: 'diet', label: 'Alimentação' },
        { id: 'previousProcedure', label: 'Já realizou procedimento estético? Qual e há quanto tempo?' },
        { id: 'photoConsent', label: 'Autoriza postagem de fotos?', type: 'choice', options: yesNo },
        { id: 'notes', label: 'Observações', type: 'textarea' },
      ] },
    ],
  },
  facial: {
    title: 'Anamnese facial',
    groups: [
      { title: 'Saúde e pele', fields: [
        { id: 'allergies', label: 'Possui alguma alergia?', type: 'choice', options: yesNo },
        { id: 'allergyDetails', label: 'Se sim, qual?' },
        { id: 'dentalImplant', label: 'Possui implante dentário, prótese ou pino?', type: 'choice', options: yesNo },
        { id: 'pregnant', label: 'Está gestante?', type: 'choice', options: yesNo },
        { id: 'breastfeeding', label: 'Está amamentando?', type: 'choice', options: yesNo },
        { id: 'roaccutane', label: 'Fez ou faz uso de Roacutan?', type: 'choice', options: yesNo },
        { id: 'roaccutaneWhen', label: 'Se sim, há quanto tempo?' },
        { id: 'psoriasis', label: 'Possui psoríase?', type: 'choice', options: yesNo },
        { id: 'acne', label: 'Costuma ter acne? Em que período?' },
        { id: 'skinDescription', label: 'Como descreve sua pele?', type: 'textarea' },
        { id: 'skinType', label: 'Tipo de pele', type: 'choice', options: ['Oleosa', 'Mista', 'Seca', 'Não se aplica'] },
        { id: 'sunExposure', label: 'Costuma se expor ao sol?', type: 'choice', options: yesNo },
        { id: 'facialHairRemoval', label: 'Faz depilação no rosto? Qual?' },
        { id: 'phototype', label: 'Fototipo Fitzpatrick', type: 'choice', options: phototypes },
      ] },
      { title: 'Hábitos e avaliação', fields: [
        { id: 'cosmetics', label: 'Uso de cosméticos', type: 'textarea' },
        { id: 'makeup', label: 'Uso de maquiagem', type: 'choice', options: ['Diário', 'Eventual', 'Não usa'] },
        { id: 'removeMakeup', label: 'Remove a maquiagem para dormir?', type: 'choice', options: yesNo },
        { id: 'makeupRemover', label: 'O que utiliza para remover?' },
        { id: 'alcohol', label: 'Uso de álcool' },
        { id: 'water', label: 'Litros de água por dia' },
        { id: 'sleep', label: 'Horas de sono' },
        { id: 'bowel', label: 'Funcionamento do intestino' },
        { id: 'diet', label: 'Alimentação' },
        { id: 'skinConditions', label: 'Condições da pele, manchas, rosácea, rugas ou flacidez', type: 'textarea' },
        { id: 'treatmentArea', label: 'Área de tratamento' },
        { id: 'photoConsent', label: 'Autoriza postagem de fotos?', type: 'choice', options: yesNo },
        { id: 'treatment', label: 'Observações e tratamento', type: 'textarea' },
      ] },
    ],
  },
}

const typeOrder: AnamnesisFormType[] = ['geral', 'corporal', 'criolipolise', 'facial']

interface Props {
  patientId: string
  patientPhone: string
  anamnesis: PatientAnamnesis
  onSave: (anamnesis: PatientAnamnesis) => Promise<void>
}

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

export default function PatientAnamnesisSection({ patientId, patientPhone, anamnesis, onSave }: Props) {
  const [modalOpen, setModalOpen] = useState(false)
  const [activeType, setActiveType] = useState<AnamnesisFormType>('geral')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [links, setLinks] = useState<AnamnesisLink[]>([])
  const [generatedLink, setGeneratedLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [creatingLink, setCreatingLink] = useState<AnamnesisFormType | null>(null)
  const [linkError, setLinkError] = useState('')

  useEffect(() => {
    api.patientAnamnesis.listLinks(patientId).then(setLinks).catch(() => setLinks([]))
  }, [patientId])

  const openForm = (type: AnamnesisFormType) => {
    setActiveType(type)
    setAnswers(anamnesis.forms[type]?.answers ?? {})
    setError('')
    setModalOpen(true)
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const submission: AnamnesisSubmission = { answers, updatedAt: new Date().toISOString() }
    try {
      await onSave({ forms: { ...anamnesis.forms, [activeType]: submission } })
      setModalOpen(false)
    } catch {
      setError('Não foi possível salvar. Verifique sua conexão e tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const createLink = async (type: AnamnesisFormType) => {
    setCreatingLink(type)
    setCopied(false)
    setLinkError('')
    try {
      const result = await api.patientAnamnesis.createLink({ patientId, formType: type })
      if (!/^[a-f0-9]{64}$/.test(result.token)) throw new Error('A API retornou um token malformado.')
      const currentLinks = await api.patientAnamnesis.listLinks(patientId)
      setLinks(currentLinks)
      const savedLink = currentLinks.find((link) => link.id === result.id)
      if (!savedLink) throw new Error('A API respondeu, mas o convite não aparece salvo no prontuário. Atualize e tente novamente.')
      if (savedLink.status !== 'pending') throw new Error(`O convite foi salvo, mas está com status ${savedLink.status}. Gere um novo link.`)
      try {
        await api.publicAnamnesis.get(result.token)
      } catch {
        throw new Error('O convite foi salvo como pendente, mas o backend não reconheceu o token público. Gere outro link e use o mais recente da lista.')
      }
      const url = `${window.location.origin}/anamnese/${result.token}`
      setGeneratedLink(url)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : ''
      if (message.includes('404')) {
        setLinkError('O backend publicado ainda não tem a rota de anamneses. Atualize o serviço do Render e tente novamente.')
      } else if (message === 'Failed to fetch') {
        setLinkError('A conexão com a API foi bloqueada. Confira ALLOWED_ORIGINS no Render e tente novamente.')
      } else {
        setLinkError(message || 'Não foi possível gerar o link. Verifique a conexão e tente novamente.')
      }
    } finally {
      setCreatingLink(null)
    }
  }

  const revokeLink = async (linkId: string) => {
    await api.patientAnamnesis.revokeLink(linkId)
    setLinks((current) => current.map((link) => link.id === linkId ? { ...link, status: 'revoked' } : link))
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(generatedLink)
    setCopied(true)
  }

  const whatsappUrl = generatedLink && patientPhone
    ? `https://wa.me/${patientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Preencha e assine sua ficha da Mitta Clínica Estética neste link: ${generatedLink}`)}`
    : ''

  return (
    <>
      <section className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-brand-gold" />
            <h2 className="font-semibold text-gray-900">Anamneses</h2>
          </div>
          <button onClick={() => openForm('geral')} className="inline-flex items-center gap-1 rounded-lg bg-brand-gold px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700">
            <Plus className="h-3.5 w-3.5" /> Nova anamnese
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {typeOrder.map((type) => {
            const submission = anamnesis.forms[type]
            return (
              <div key={type} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{anamnesisForms[type].title}</p>
                    <p className="text-xs text-gray-500">{submission ? `Atualizada em ${new Date(submission.updatedAt).toLocaleDateString('pt-BR')}` : 'Ainda não preenchida'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => openForm(type)} className="text-sm font-medium text-brand-gold hover:text-brand-700">
                    {submission ? 'Editar' : 'Preencher'}
                  </button>
                  <button type="button" onClick={() => createLink(type)} disabled={creatingLink !== null} title="Gerar link para a cliente" className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                    <Link2 className="h-3.5 w-3.5" /> {creatingLink === type ? 'Gerando...' : 'Gerar link'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
        {linkError && <p role="alert" className="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">{linkError}</p>}
        {generatedLink && (
          <div className="border-t border-gray-100 bg-amber-50/60 px-5 py-4">
            <p className="mb-2 text-sm font-medium text-gray-800">Link pronto para enviar à cliente</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input readOnly value={generatedLink} className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700" />
              <button onClick={copyLink} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"><Copy className="h-4 w-4" /> {copied ? 'Copiado' : 'Copiar'}</button>
              {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
            </div>
            <p className="mt-2 text-xs text-gray-500">Válido por 7 dias e de uso único. Ao gerar outro link para esta ficha, o anterior será revogado.</p>
          </div>
        )}
        {links.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4">
            <h3 className="mb-2 text-xs font-semibold uppercase text-gray-500">Links e assinaturas</h3>
            <div className="space-y-2">
              {links.map((link) => (
                <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-3">
                    {link.signatureImage && <img src={link.signatureImage} alt={`Assinatura de ${link.signerName || 'cliente'}`} className="h-10 w-24 rounded border border-gray-200 bg-white object-contain" />}
                    <div>
                      <p className="text-xs font-medium text-gray-800">{anamnesisForms[link.formType]?.title ?? 'Anamnese'}{link.signerName ? ` · ${link.signerName}` : ''}</p>
                      <p className="text-xs text-gray-500">{link.status === 'submitted' ? `Assinada em ${new Date(link.submittedAt || '').toLocaleString('pt-BR')}` : link.status === 'pending' ? `Pendente até ${new Date(link.expiresAt).toLocaleDateString('pt-BR')}` : 'Revogado ou expirado'}</p>
                    </div>
                  </div>
                  {link.status === 'pending' && <button type="button" onClick={() => revokeLink(link.id)} title="Revogar link" className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"><Ban className="h-4 w-4" /></button>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={anamnesisForms[activeType].title} maxWidth="max-w-4xl">
        <form onSubmit={save} className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {typeOrder.map((type) => (
              <button key={type} type="button" onClick={() => { setActiveType(type); setAnswers(anamnesis.forms[type]?.answers ?? {}) }} className={`rounded-lg px-3 py-2 text-sm ${activeType === type ? 'bg-brand-gold text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {anamnesisForms[type].title}
              </button>
            ))}
          </div>
          {anamnesisForms[activeType].groups.map((group) => (
            <fieldset key={group.title} className="space-y-4">
              <legend className="mb-1 border-b border-gray-100 pb-2 text-sm font-semibold text-gray-800">{group.title}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.fields.map((field) => (
                  <div key={field.id} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">{field.label}</label>
                    {field.type === 'choice' ? (
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {field.options?.map((option) => (
                          <label key={option} className="inline-flex items-center gap-2 text-sm text-gray-600">
                            <input type="radio" name={`${activeType}-${field.id}`} value={option} checked={answers[field.id] === option} onChange={() => setAnswers((current) => ({ ...current, [field.id]: option }))} className="accent-amber-600" />
                            {option}
                          </label>
                        ))}
                      </div>
                    ) : field.type === 'textarea' ? (
                      <textarea rows={3} value={answers[field.id] ?? ''} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400" />
                    ) : (
                      <input type="text" value={answers[field.id] ?? ''} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400" />
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60">
              <Save className="h-4 w-4" /> {saving ? 'Salvando...' : 'Salvar anamnese'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}