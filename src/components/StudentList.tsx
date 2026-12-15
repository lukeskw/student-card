import type { IndexState, Student } from '../types'
import { Button } from './ui'

interface Props {
  students: Student[]
  saving: boolean
  indexState: IndexState
  onEdit: (student: Student) => void
  onDelete: (student: Student) => void
}

export default function StudentList({ students, saving, indexState, onEdit, onDelete }: Props) {
  return (
    <>
      <h2 className="mt-8 text-xl font-bold">Estudantes cadastrados</h2>
      <ul className="mt-3 divide-y">
        {students.map((student) => (
          <li className="flex items-center justify-between gap-4 py-2" key={student.email}>
            <div className="min-w-0">
              <strong>{student.name}</strong>
              <br />
              <span className="break-all text-sm">
                {student.email} · {student.code}
              </span>
            </div>
            <div className="flex shrink-0">
              <a
                href={`/admin/preview/${encodeURIComponent(student.validationId || student.code)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visualizar ${student.name} em nova aba`}
                title="Visualizar em nova aba"
                className="rounded p-2 text-purple-800 hover:bg-purple-100"
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </a>
              <Button
                variant="icon"
                disabled={saving || indexState !== 'ready'}
                aria-label={`Editar ${student.name}`}
                title="Editar"
                onClick={() => onEdit(student)}
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                </svg>
              </Button>
              <Button
                variant="dangerIcon"
                disabled={saving || indexState !== 'ready'}
                aria-label={`Excluir ${student.name}`}
                title="Excluir"
                onClick={() => onDelete(student)}
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" />
                </svg>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
