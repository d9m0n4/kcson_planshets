import { AppError, type ErrorCode } from '../lib/errors'

export class ApiError extends AppError {
  constructor(
    code: ErrorCode,
    public readonly status: number,
    detail?: string,
  ) {
    super(code, detail)
  }
}

export async function request(
  path: string,
  init: RequestInit = {},
  errorCode: ErrorCode = 'REQUEST_FAILED',
): Promise<Response> {
  const response = await fetch(path, { ...init, credentials: 'include' })
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: unknown } | null
    throw new ApiError(
      errorCode,
      response.status,
      typeof data?.error === 'string' ? data.error : undefined,
    )
  }
  return response
}

export function sendJson(
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body: object,
  errorCode: ErrorCode,
) {
  return request(
    path,
    { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    errorCode,
  )
}
