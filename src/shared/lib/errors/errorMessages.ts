export const ERROR_MESSAGES = {
  UNEXPECTED: 'Не удалось выполнить действие. Попробуйте ещё раз.',
  NETWORK: 'Нет связи с сервером. Проверьте подключение и попробуйте снова.',
  REQUEST_FAILED: 'Не удалось выполнить запрос к серверу.',
  REGISTRY_LOAD_FAILED: 'Не удалось загрузить данные реестра.',
  SESSION_CHECK_FAILED: 'Не удалось проверить сессию.',
  LOGIN_FAILED: 'Не удалось войти. Проверьте логин и пароль администратора.',
  LOGOUT_FAILED: 'Не удалось выйти из приложения. Попробуйте ещё раз.',
  RECORD_SAVE_FAILED: 'Не удалось сохранить запись.',
  IMPORT_FAILED: 'Не удалось импортировать данные.',
  ASSIGNMENT_SAVE_FAILED: 'Не удалось изменить назначение планшета.',
  TABLET_SAVE_FAILED: 'Не удалось сохранить планшет.',
  TABLET_EXPORT_FAILED: 'Не удалось выгрузить реестр планшетов в Excel. Попробуйте ещё раз.',
  MOVEMENT_DOCUMENT_FAILED: 'Не удалось подготовить документ перемещения.',
  PASSWORD_SAVE_FAILED: 'Не удалось сохранить пароль.',
  ACCOUNT_NOT_FOUND: 'Учётная запись не найдена.',
  ACCOUNT_UNKNOWN: 'Не удалось определить учётную запись.',
  EMPLOYEE_SAVE_FAILED: 'Не удалось сохранить данные сотрудника.',
  EMPLOYEE_DISMISS_FAILED: 'Не удалось уволить сотрудника.',
  KEY_REPLACE_FAILED: 'Не удалось заменить VipNet-ключ.',
  KEY_SAVE_FAILED: 'Не удалось сохранить версию VipNet-ключа.',
  KEY_ARCHIVE_FAILED: 'Не удалось переместить версию VipNet-ключа в архив.',
  TEMPLATE_DOWNLOAD_FAILED: 'Не удалось скачать шаблон с сервера.',
  IMPORT_FILE_READ_FAILED: 'Не удалось прочитать Excel-файл.',
} as const

export type ErrorCode = keyof typeof ERROR_MESSAGES

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    public readonly detail?: string,
  ) {
    super(ERROR_MESSAGES[code])
    this.name = 'AppError'
  }
}

export const ERROR_TOAST_EVENT = 'app:error-toast'

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    const message = ERROR_MESSAGES[error.code]
    return error.detail ? `${message} ${error.detail}` : message
  }

  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return ERROR_MESSAGES.NETWORK
  }

  if (typeof error === 'string' && error in ERROR_MESSAGES) {
    return ERROR_MESSAGES[error as ErrorCode]
  }
  return ERROR_MESSAGES.UNEXPECTED
}

export function handleError(error: unknown): string {
  const message = getErrorMessage(error)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ERROR_TOAST_EVENT, { detail: { message } }))
  }
  return message
}
