import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, Upload } from 'lucide-react'
import { Button, Dialog, DialogActions, FormField, Select } from '../../../shared/ui'
import { importKinds, parseImportFile, type ImportKind, type ImportRow } from '../model/importData'
import { AppError, handleError } from '../../../shared/lib/errors'

export function ImportDataDialog({
  onClose,
  onImport,
}: {
  onClose: () => void
  onImport: (kind: ImportKind, rows: ImportRow[]) => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [kind, setKind] = useState<ImportKind>('employees')
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState<ImportRow[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  const downloadTemplate = async () => {
    try {
      const response = await fetch(`/api/templates/import/${kind}`, { credentials: 'include' })
      if (!response.ok) throw new AppError('TEMPLATE_DOWNLOAD_FAILED')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = importKinds[kind].fileName
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      handleError(error)
    }
  }

  const selectKind = (value: ImportKind) => {
    setKind(value)
    setFileName('')
    setRows([])
    setErrors([])
    if (inputRef.current) inputRef.current.value = ''
  }

  const readFile = async (file?: File) => {
    setFileName(file?.name || '')
    setRows([])
    setErrors([])
    if (!file) return
    if (!/\.xlsx?$/i.test(file.name)) {
      setErrors(['Поддерживаются файлы Excel .xlsx и .xls.'])
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors(['Размер файла не должен превышать 10 МБ.'])
      return
    }
    try {
      const parsed = await parseImportFile(file, kind)
      setRows(parsed.rows)
      setErrors(parsed.errors)
    } catch (error) {
      handleError(
        new AppError('IMPORT_FILE_READ_FAILED', error instanceof Error ? error.message : undefined),
      )
    }
  }

  const submit = async () => {
    setBusy(true)
    setErrors([])
    try {
      await onImport(kind, rows)
    } catch (error) {
      handleError(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      title="Импорт из Excel"
      description="Скачайте шаблон нужного типа, заполните его и проверьте строки перед записью в базу."
      onClose={onClose}
      size="md"
    >
      <div className="space-y-5">
        <FormField label="Что импортируем">
          <Select value={kind} onChange={(event) => selectKind(event.target.value as ImportKind)}>
            {Object.entries(importKinds).map(([value, definition]) => (
              <option key={value} value={value}>
                {definition.title}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-900">Требования к файлу</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600">
            {importKinds[kind].guide.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Button variant="secondary" className="mt-3" onClick={downloadTemplate}>
            <Download size={14} /> Скачать шаблон
          </Button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className="sr-only"
          onChange={(event) => void readFile(event.target.files?.[0])}
        />
        <Button
          variant="unstyled"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-5 text-center hover:border-brand-400 hover:bg-brand-50/30"
        >
          {fileName ? (
            <FileSpreadsheet className="text-emerald-600" size={20} />
          ) : (
            <Upload className="text-slate-400" size={20} />
          )}
          <span className="text-sm font-medium text-slate-800">
            {fileName || 'Выберите заполненный Excel-файл'}
          </span>
          <span className="text-xs text-slate-500">.xlsx или .xls, до 10 МБ</span>
        </Button>

        {rows.length > 0 && errors.length === 0 && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Файл проверен: готово к импорту строк — {rows.length}.
          </div>
        )}
        {errors.length > 0 && (
          <div
            role="alert"
            className="max-h-40 overflow-y-auto rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800"
          >
            <p className="mb-1 font-semibold">Найдены ошибки ({errors.length})</p>
            <ul className="list-disc space-y-0.5 pl-4">
              {errors.slice(0, 30).map((error, index) => (
                <li key={`${index}-${error}`}>{error}</li>
              ))}
            </ul>
            {errors.length > 30 && <p className="mt-1">Показаны первые 30 ошибок.</p>}
          </div>
        )}

        <DialogActions
          onCancel={onClose}
          label={busy ? 'Загрузка…' : `Импортировать${rows.length ? ` (${rows.length})` : ''}`}
          onSave={submit}
          disabled={busy || !rows.length || errors.length > 0}
        />
      </div>
    </Dialog>
  )
}
