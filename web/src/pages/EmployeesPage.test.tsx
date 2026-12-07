import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import EmployeesPage from './EmployeesPage'
import { api } from '../api'

const employee = {
  id: 1, employee_number: 'EMP00001', full_name: 'Asha Rao', email: 'asha@acme.example', country: 'India',
  department: 'Engineering', job_title: 'Senior Engineer', hired_on: '2020-01-01', active: true,
  salary: { amount_cents: 2_500_000_00, currency: 'INR', effective_on: '2024-01-01' },
}

describe('EmployeesPage', () => {
  beforeEach(() => {
    vi.spyOn(api, 'filters').mockResolvedValue({ countries: ['India'], departments: ['Engineering'], job_titles: [] })
    vi.spyOn(api, 'employees').mockResolvedValue({
      data: [employee], meta: { page: 1, per_page: 25, total: 1, total_pages: 1 },
    })
  })
  afterEach(() => vi.restoreAllMocks())

  it('lists employees with their current salary in the original currency', async () => {
    render(<EmployeesPage />)
    expect(await screen.findByText('Asha Rao')).toBeInTheDocument()
    expect(screen.getByText(/₹|INR/)).toBeInTheDocument()
  })

  it('searches after typing (debounced) and resets to page 1', async () => {
    render(<EmployeesPage />)
    await screen.findByText('Asha Rao')
    await userEvent.type(screen.getByLabelText(/search/i), 'asha')
    await waitFor(() => expect(api.employees).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'asha', page: 1 })))
  })
})
