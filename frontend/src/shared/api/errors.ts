export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  traceId?: string
  errors?: Record<string, string[]>
}

export function isProblemDetails(value: unknown): value is ProblemDetails {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return typeof obj.type === 'string' || typeof obj.title === 'string' || typeof obj.status === 'number'
}

export function toUserMessage(problem: ProblemDetails): string {
  if (problem.detail) return problem.detail

  switch (problem.status) {
    case 400:
      return 'Os dados enviados sao invalidos. Verifique e tente novamente.'
    case 401:
      return 'Sua sessao expirou. Entre novamente.'
    case 403:
      return 'Voce nao tem permissao para realizar esta acao.'
    case 404:
      return 'O recurso solicitado nao foi encontrado.'
    case 409:
      return 'Houve um conflito ao processar sua solicitacao. Tente novamente.'
    case 422:
      return 'Os dados enviados nao puderam ser processados. Verifique os campos.'
    case 500:
    case 502:
    case 503:
      return 'Tivemos um problema no servidor. Tente novamente em alguns instantes.'
    default:
      return problem.title ?? 'Ocorreu um erro inesperado. Tente novamente.'
  }
}

export class ApiError extends Error {
  public readonly problem: ProblemDetails
  public readonly status: number

  constructor(problem: ProblemDetails, status: number) {
    super(toUserMessage(problem))
    this.name = 'ApiError'
    this.problem = problem
    this.status = status
  }
}
