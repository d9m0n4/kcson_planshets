export type AuditEntry = {
  id: string
  title: string
  detail: string
  date: string
  type: 'key' | 'password' | 'device'
}
