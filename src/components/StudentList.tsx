import type { IndexState, Student } from '../types'

interface Props {
  students: Student[]
  saving: boolean
  indexState: IndexState
  onEdit: (student: Student) => void
  onDelete: (student: Student) => void
}

export default function StudentList({ students, saving, indexState, onEdit, onDelete }: Props) {
  return <>
    <h2 className="mt-8 text-xl font-bold">Estudantes cadastrados</h2>
    <ul className="mt-3 divide-y">{students.map((s) => <li className="flex items-center justify-between gap-4 py-2" key={s.email}><div className="min-w-0"><strong>{s.name}</strong><br /><span className="break-all text-sm">{s.email} · {s.code}</span></div><div className="flex shrink-0"><button type="button" disabled={saving || indexState !== 'ready'} aria-label={`Editar ${s.name}`} title="Editar" className="rounded p-2 text-purple-800 hover:bg-purple-100 disabled:opacity-50" onClick={() => onEdit(s)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button><button type="button" disabled={saving || indexState !== 'ready'} aria-label={`Excluir ${s.name}`} title="Excluir" className="rounded p-2 text-red-700 hover:bg-red-100 disabled:opacity-50" onClick={() => onDelete(s)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/></svg></button></div></li>)}</ul>
  </>
}
