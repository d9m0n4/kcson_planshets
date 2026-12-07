import { useMemo, useRef, useState } from 'react'
import { Check, FileKey2, FolderOpen, X } from 'lucide-react'
import type { VipnetKey } from '../../../entities/asset'
import { formatKeyDate, keyDateTimestamp } from '../../../shared/utils'

type FileVersion = { filename: string; keyName: string; modifiedAt: string; relativePath: string }
type Candidate = FileVersion & { match?: VipnetKey; state: 'new' | 'old' | 'unknown' }

export function ImportKeysDialog({
  keys,
  onClose,
  onImport,
}: {
  keys: VipnetKey[]
  onClose: () => void
  onImport: (versions: VipnetKey[]) => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<FileVersion[]>([])
  const [folderName, setFolderName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const candidates = useMemo<Candidate[]>(() => {
    const grouped = new Map<string, FileVersion>()
    for (const file of files) {
      const key = normalize(file.keyName)
      const previous = grouped.get(key)
      if (!previous || file.modifiedAt > previous.modifiedAt) grouped.set(key, file)
    }
    return [...grouped.values()]
      .map((file) => {
        const matches = keys.filter((key) => normalize(key.name) === normalize(file.keyName))
        const match = matches.sort(
          (a, b) => keyDateTimestamp(b.generatedAt) - keyDateTimestamp(a.generatedAt),
        )[0]
        const state: Candidate['state'] = !match
          ? 'unknown'
          : keyDateTimestamp(file.modifiedAt) > keyDateTimestamp(match.generatedAt)
            ? 'new'
            : 'old'
        return { ...file, match, state }
      })
      .sort((a, b) => a.keyName.localeCompare(b.keyName, 'ru'))
  }, [files, keys])

  const onChooseFiles = (selected: FileList | null) => {
    if (!selected) return
    const next = Array.from(selected)
      .filter((file) => !file.name.startsWith('.') && file.size > 0)
      .map((file) => {
        const path =
          (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name
        const keyName = file.name.replace(/\.[^.]+$/, '')
        const modifiedAt = new Date(file.lastModified).toISOString()
        return { filename: file.name, keyName, modifiedAt, relativePath: path }
      })
    setFiles(next)
    const firstPath = (selected[0] as (File & { webkitRelativePath?: string }) | undefined)
      ?.webkitRelativePath
    setFolderName(firstPath?.split('/')[0] || 'Выбранная папка')
  }

  const importVersions = async () => {
    const versions = candidates
      .filter((candidate) => candidate.state === 'new' && candidate.match)
      .map((candidate, index) => ({
        id: `folder-${Date.now()}-${index}`,
        name: candidate.match!.name,
        password: candidate.match!.password,
        generatedAt: candidate.modifiedAt.slice(0, 10),
        sourceFile: candidate.relativePath,
        sourceFileMtime: candidate.modifiedAt,
        status: 'Свободен' as const,
      }))
    setBusy(true)
    setError('')
    try {
      await onImport(versions)
    } catch (importError) {
      setError(
        importError instanceof Error
          ? importError.message
          : 'Не удалось импортировать версии ключей.',
      )
    } finally {
      setBusy(false)
    }
  }
  const newerCount = candidates.filter((item) => item.state === 'new').length

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[min(780px,92vh)] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileKey2 size={18} />
            </div>
            <h2 className="mt-3 text-base font-semibold text-ink">Считать новые версии VipNet</h2>
            <p className="mt-1 max-w-[590px] text-xs leading-5 text-muted">
              Выберите распакованную папку. Приложение сравнит имена файлов с реестром и возьмёт
              дату последнего изменения файла.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </div>
        <div className="scrollbar-soft overflow-y-auto px-6 py-5">
          <input
            ref={(element) => {
              inputRef.current = element
              element?.setAttribute('webkitdirectory', '')
              element?.setAttribute('directory', '')
            }}
            type="file"
            multiple
            className="hidden"
            onChange={(event) => {
              onChooseFiles(event.currentTarget.files)
              event.currentTarget.value = ''
            }}
          />
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-[#fafbfd] px-4 py-7 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-100">
              <FolderOpen size={20} />
            </div>
            <div className="mt-3 text-xs font-semibold text-ink">
              {folderName || 'Папка с файлами ключей'}
            </div>
            <p className="mt-1 max-w-[390px] text-[10px] leading-4 text-muted">
              Будут использованы имя файла и время последнего изменения. Содержимое файлов не
              передаётся и не требуется для сравнения.
            </p>
            <button
              onClick={() => inputRef.current?.click()}
              className="mt-4 flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-3.5 text-[11px] font-semibold text-white hover:bg-brand-700"
            >
              <FolderOpen size={14} />
              Выбрать папку
            </button>
          </div>
          {files.length > 0 && (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-ink">Результат сравнения</h3>
                  <p className="mt-1 text-[10px] text-muted">
                    Файлов: {files.length} · новых версий: {newerCount} · без совпадения:{' '}
                    {candidates.filter((item) => item.state === 'unknown').length}
                  </p>
                </div>
                <button
                  onClick={() => inputRef.current?.click()}
                  className="text-[10px] font-semibold text-brand-600"
                >
                  Выбрать другую папку
                </button>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                <div className="scrollbar-soft max-h-[270px] overflow-auto">
                  <table className="w-full min-w-[560px] text-left">
                    <thead className="sticky top-0 bg-[#fafbfd]">
                      <tr className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-3 py-2.5">Имя файла / ключа</th>
                        <th className="px-3 py-2.5">Дата изменения</th>
                        <th className="px-3 py-2.5">Сопоставление</th>
                      </tr>
                    </thead>
                    <tbody>
                      {candidates.map((candidate) => (
                        <tr key={candidate.relativePath} className="border-t border-line/70">
                          <td className="max-w-[250px] truncate px-3 py-2.5">
                            <div className="truncate font-mono text-[10px] text-slate-700">
                              {candidate.filename}
                            </div>
                            <div className="mt-0.5 truncate text-[9px] text-muted">
                              {candidate.keyName}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-[10px] text-slate-600">
                            {formatKeyDate(candidate.modifiedAt)}
                          </td>
                          <td className="px-3 py-2.5">
                            {candidate.state === 'new' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                                <Check size={10} />
                                Новая версия
                              </span>
                            ) : candidate.state === 'old' ? (
                              <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-medium text-slate-500">
                                Уже учтена
                              </span>
                            ) : (
                              <span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-medium text-amber-700">
                                Нет в реестре
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {candidates.some((item) => item.state === 'unknown') && (
                <p className="mt-2 text-[10px] leading-4 text-amber-700">
                  Файлы без совпавшего названия не импортируются автоматически. Сначала добавьте
                  такой ключ в реестр.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-6 py-4">
          <div>
            <p className="text-[9px] leading-4 text-muted">
              Каждая новая дата сохранится отдельной версией. Существующие назначения ключей
              останутся без изменений.
            </p>
            {error && (
              <p role="alert" className="mt-1 text-xs text-rose-700">
                {error}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={onClose}
              className="h-9 rounded-lg border border-line px-3 text-[11px] font-medium text-slate-600"
            >
              Отмена
            </button>
            <button
              disabled={!newerCount || busy}
              onClick={importVersions}
              className="h-9 rounded-lg bg-brand-600 px-3.5 text-[11px] font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {busy ? 'Сохранение…' : `Импортировать ${newerCount || ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function normalize(value: string) {
  return value.trim().toLocaleLowerCase('ru').replace(/\s+/g, '')
}
