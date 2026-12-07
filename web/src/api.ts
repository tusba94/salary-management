const BASE = import.meta.env.VITE_API_URL ?? ''

export type Salary = { amount_cents: number; currency: string; effective_on: string }
export type Employee = {
  id: number; employee_number: string; full_name: string; email: string; country: string
  department: string; job_title: string; hired_on: string; active: boolean; salary: Salary | null
}
export type EmployeeInput = Omit<Employee, 'id' | 'salary' | 'active'>
export type Page = { page: number; per_page: number; total: number; total_pages: number }
export type SalaryRecord = Salary & { id: number }
export type Filters = { countries: string[]; departments: string[]; job_titles: string[] }

export class ApiError extends Error {
  constructor(public errors: string[]) { super(errors.join(', ')) }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' }, ...init,
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.errors ?? [`Request failed (${res.status})`])
  return body
}

export const api = {
  employees: (params: Record<string, string | number>) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '').map(([k, v]) => [k, String(v)]))
    return request<{ data: Employee[]; meta: Page }>(`/api/employees?${qs}`)
  },
  createEmployee: (e: EmployeeInput) =>
    request<{ data: Employee }>('/api/employees', { method: 'POST', body: JSON.stringify({ employee: e }) }),
  updateEmployee: (id: number, e: Partial<EmployeeInput>) =>
    request<{ data: Employee }>(`/api/employees/${id}`, { method: 'PATCH', body: JSON.stringify({ employee: e }) }),
  salaryRecords: (id: number) => request<{ data: SalaryRecord[] }>(`/api/employees/${id}/salary_records`),
  addSalary: (id: number, s: { amount_cents: number; currency: string; effective_on: string }) =>
    request<{ data: SalaryRecord }>(`/api/employees/${id}/salary_records`, {
      method: 'POST', body: JSON.stringify({ salary_record: s }),
    }),
  filters: () => request<Filters>('/api/filters'),
}
