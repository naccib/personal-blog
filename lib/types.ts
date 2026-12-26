export interface D1Stmt {
  bind(...values: unknown[]): D1Stmt
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  first<T = Record<string, unknown>>(): Promise<T | null>
  run(): Promise<unknown>
}

export interface D1 {
  prepare(sql: string): D1Stmt
}

export interface Env {
  DB: D1
  TEAM_DOMAIN?: string
  POLICY_AUD?: string
}
