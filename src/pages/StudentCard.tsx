import { QRCodeSVG } from 'qrcode.react'
import { PageShell } from '../components/ui'
import SignOut from '../components/SignOut'
import type { Student } from '../types'
import { formatBirthDate } from '../utils/date'

export default function StudentCard({
  student: s,
  preview = false,
}: {
  student: Student
  preview?: boolean
}) {
  const validationUrl = `${window.location.origin}/validation/${encodeURIComponent(s.validationId || s.code)}`
  return (
    <PageShell className="flex flex-col items-center">
      {preview ? (
        <p className="mb-6 text-sm">Prévia de administrador</p>
      ) : (
        <div className="mb-6 self-end">
          <SignOut />
        </div>
      )}
      <img
        src="/clube-do-estudante-hd.png"
        alt="Clube do Estudante"
        className="mb-10 w-48 mix-blend-lighten contrast-150"
      />
      <div
        className="mb-10 flex w-full max-w-[600px] flex-col gap-3 overflow-hidden rounded-sm bg-[rgb(0,167,181)] px-8 py-6"
        style={{ backgroundImage: 'url(/card-waves.svg)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <p className="text-4xl font-black leading-none">SNE</p>
            <p className="text-[9px] leading-tight">
              Sociedade
              <br />
              Nacional dos
              <br />
              Estudantes
            </p>
          </div>
          <img src="/clube_do_estudante_white_logo.png" alt="Clube do Estudante" className="w-28" />
        </div>
        <div className="flex items-center gap-5 sm:gap-12">
          {(s.photoData || s.photoUrl) && (
            <img
              src={s.photoData || s.photoUrl}
              alt="Foto do estudante"
              className="h-36 w-28 shrink-0 rounded border border-white object-cover"
            />
          )}
          <div className="min-w-0 text-xs leading-snug">
            <p className="text-sm font-semibold">{s.name}</p>
            <p>CPF: {s.cpf}</p>
            <p>CNH: {s.cnh}</p>
            <p>DATA NASC.: {formatBirthDate(s.birthDate)}</p>
            <p>{s.institution}</p>
            <p>{s.course}</p>
            <p>{s.level}</p>
            <p>MATRÍCULA: {s.enrollment}</p>
            <p className="mt-2 font-semibold">CÓD. USO</p>
            <p className="break-all">{s.code}</p>
            <p className="mt-2 text-3xl font-bold">{s.year}</p>
          </div>
        </div>
      </div>
      <h2 className="mb-4 text-2xl">QRCode de validação:</h2>
      <div className="rounded-2xl bg-[rgb(30,20,45)] p-6">
        <QRCodeSVG value={validationUrl} size={288} marginSize={0} title="Código de validação" />
      </div>
    </PageShell>
  )
}
