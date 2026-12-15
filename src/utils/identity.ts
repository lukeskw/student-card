export function normalizeCpf(value: string | null | undefined) {
  return String(value || '').replace(/\D/g, '')
}

export function checkExistingCpfs(records: ReadonlyArray<{ cpf: string }>) {
  const seen = new Set()
  for (const student of records) {
    const cpf = normalizeCpf(student.cpf)
    if (cpf.length !== 11)
      throw new Error(
        'Um cadastro existente tem CPF inválido. Corrija-o no Firestore antes de continuar.',
      )
    if (seen.has(cpf))
      throw new Error(
        'Existem CPFs duplicados nos cadastros. Resolva as duplicatas no Firestore antes de continuar.',
      )
    seen.add(cpf)
  }
}
