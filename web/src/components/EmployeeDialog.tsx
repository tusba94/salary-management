import { useState } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField,
} from '@mui/material'
import { api, ApiError, type Employee, type EmployeeInput, type Filters } from '../api'

type Props = { employee: Employee | null; filters: Filters; onClose: () => void; onSaved: () => void }

const blank: EmployeeInput = {
  employee_number: '', full_name: '', email: '', country: '', department: '', job_title: '', hired_on: '',
}

export default function EmployeeDialog({ employee, onClose, onSaved }: Props) {
  const [form, setForm] = useState<EmployeeInput>(
    employee ? { ...blank, ...Object.fromEntries(Object.keys(blank).map((k) => [k, (employee as never)[k]])) } : blank,
  )
  const [errors, setErrors] = useState<string[]>([])
  const fields: [keyof EmployeeInput, string, string?][] = [
    ['employee_number', 'Employee ID'], ['full_name', 'Full name'], ['email', 'Email'],
    ['country', 'Country'], ['department', 'Department'], ['job_title', 'Job title'],
    ['hired_on', 'Hired on', 'date'],
  ]

  async function save() {
    try {
      if (employee) await api.updateEmployee(employee.id, form)
      else await api.createEmployee(form)
      onSaved()
    } catch (e) {
      setErrors(e instanceof ApiError ? e.errors : ['Something went wrong'])
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{employee ? 'Edit employee' : 'Add employee'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {errors.length > 0 && <Alert severity="error">{errors.join('. ')}</Alert>}
          {fields.map(([key, label, type]) => (
            <TextField key={key} label={label} type={type} value={form[key]}
              slotProps={type === 'date' ? { inputLabel: { shrink: true } } : undefined}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save}>Save</Button>
      </DialogActions>
    </Dialog>
  )
}
