export interface StudentFields {
  email: string
  name: string
  cpf: string
  cnh: string
  birthDate: string
  institution: string
  course: string
  level: string
  enrollment: string
  year: string
}

export interface Student extends StudentFields {
  code: string
  cpfKey?: string
  validationId?: string
  version?: string
  photoData?: string
  photoUrl?: string
}

export interface StudentInput extends StudentFields {
  cpfKey: string
}

export type NewStudent = StudentInput & {
  code: string
  validationId: string
  version: string
  photoData: string
}

export type StudentRecord = Student & { id: string }
export type IndexState = 'loading' | 'syncing' | 'migration' | 'ready'
export type ValidationCard = Pick<Student, 'name' | 'institution' | 'year' | 'code'>
