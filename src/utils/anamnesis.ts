export type AnamnesisFormType = 'geral' | 'corporal' | 'criolipolise' | 'facial'

export interface AnamnesisSubmission {
  answers: Record<string, string>
  updatedAt: string
}

export interface PatientAnamnesis {
  forms: Partial<Record<AnamnesisFormType, AnamnesisSubmission>>
}

const marker = '[[MITTA_ANAMNESE_V1]]'

export function readPatientNotes(value: string) {
  const markerIndex = value.indexOf(marker)
  if (markerIndex < 0) return { notes: value, anamnesis: { forms: {} } as PatientAnamnesis }

  try {
    const anamnesis = JSON.parse(value.slice(markerIndex + marker.length)) as PatientAnamnesis
    return { notes: value.slice(0, markerIndex), anamnesis }
  } catch {
    return { notes: value, anamnesis: { forms: {} } as PatientAnamnesis }
  }
}

export function writePatientNotes(notes: string, anamnesis: PatientAnamnesis) {
  const cleanNotes = readPatientNotes(notes).notes.trimEnd()
  const metadata = `${marker}${JSON.stringify(anamnesis)}`
  return cleanNotes ? `${cleanNotes}\n\n${metadata}` : metadata
}