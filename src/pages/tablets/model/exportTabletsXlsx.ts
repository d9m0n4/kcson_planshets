import { DISTRICTS } from '../../../entities/department'
import type { Employee } from '../../../entities/employee'
import type { Tablet } from '../../../entities/tablet'

const headers = [
  'Марка',
  'Модель',
  'Серийный номер',
  'Инвентарный номер',
  'Сотрудник',
  'Подразделение',
  'VipNet',
  'Состояние',
]

export async function exportTabletsXlsx(tablets: Tablet[], employees: Employee[]) {
  const { utils, writeFileXLSX } = await import('xlsx')
  const employeeNames = new Map(employees.map((person) => [person.id, person.name]))
  const rowsByDistrict = new Map<string, string[][]>(DISTRICTS.map((district) => [district, []]))
  const otherRows: string[][] = []

  for (const tablet of tablets) {
    const rows = rowsByDistrict.get(tablet.district) ?? otherRows
    rows.push([
      tablet.brand,
      tablet.model,
      tablet.serial,
      tablet.inventory,
      (tablet.workerId && employeeNames.get(tablet.workerId)) || '',
      tablet.district,
      tablet.keyName || '',
      tablet.status,
    ])
  }
  if (otherRows.length) rowsByDistrict.set('Другие подразделения', otherRows)

  const workbook = utils.book_new()
  for (const [district, rows] of rowsByDistrict) {
    const sheet = utils.aoa_to_sheet([headers, ...rows])
    sheet['!cols'] = [18, 32, 22, 22, 40, 20, 22, 22].map((wch) => ({ wch }))
    const range = sheet['!ref']
    if (rows.length && range) sheet['!autofilter'] = { ref: range }
    utils.book_append_sheet(workbook, sheet, district)
  }

  writeFileXLSX(workbook, 'реестр-планшетов.xlsx')
}
