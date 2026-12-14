import { button, input } from './styles'

const fields = [
  ['email', 'E-mail Google', 'email'], ['name', 'Nome completo', 'text'],
  ['cpf', 'CPF', 'text'], ['cnh', 'CNH', 'text'], ['birthDate', 'Data de nascimento', 'date'],
  ['institution', 'Instituição de ensino', 'text'], ['course', 'Curso', 'text'],
  ['level', 'Nível de ensino', 'text'], ['enrollment', 'Matrícula', 'text'],
  ['year', 'Ano de validade', 'number'],
]

export default function StudentForm({ editing, saving, indexState, onSubmit, onCancel }) {
  return <>
    <h2 className="mt-6 text-xl font-bold">{editing ? 'Editar carteirinha' : 'Nova carteirinha'}</h2>
    <form key={editing?.email || 'new'} onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
      {fields.map(([name, label, type]) => <label key={name} className="text-sm font-semibold">{label}<input name={name} type={type} className={input} defaultValue={editing?.[name] || ''} readOnly={name === 'email' && !!editing} required={name !== 'cnh'} min={name === 'year' ? '2020' : undefined} max={name === 'year' ? '2100' : undefined} />{name === 'email' && editing && <span className="mt-1 block font-normal">O e-mail de acesso não pode ser alterado.</span>}</label>)}
      <label className="text-sm font-semibold">{editing ? 'Substituir foto (opcional)' : 'Foto (opcional)'}{editing && (editing.photoData || editing.photoUrl) && <img src={editing.photoData || editing.photoUrl} alt="Foto atual do estudante" className="mt-2 h-36 w-28 rounded object-cover" />}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={input} /><span className="mt-1 block font-normal">{editing ? 'Deixe em branco para manter a foto atual. ' : ''}JPEG, PNG ou WebP; até 8 MB.</span></label>
      <button className={`${button} sm:col-span-2`} disabled={saving || indexState !== 'ready'}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar estudante'}</button>
      {editing && <button type="button" className="underline sm:col-span-2" disabled={saving} onClick={onCancel}>Cancelar edição</button>}
    </form>
  </>
}
