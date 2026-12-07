import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Box, Button, MenuItem, Pagination, Paper, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import { api, type Employee, type Filters, type Page } from '../api'
import { formatMoney } from '../money'
import { useDebounced } from '../useDebounced'
import EmployeeDialog from '../components/EmployeeDialog'
import SalaryDialog from '../components/SalaryDialog'

export default function EmployeesPage() {
  const [q, setQ] = useState('')
  const [country, setCountry] = useState('')
  const [department, setDepartment] = useState('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<Employee[]>([])
  const [meta, setMeta] = useState<Page | null>(null)
  const [filters, setFilters] = useState<Filters>({ countries: [], departments: [], job_titles: [] })
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Employee | 'new' | null>(null)
  const [salaryFor, setSalaryFor] = useState<Employee | null>(null)
  const dq = useDebounced(q)

  const load = useCallback(() => {
    api.employees({ q: dq, country, department, page, per_page: 25 })
      .then((r) => { setRows(r.data); setMeta(r.meta); setError(null) })
      .catch((e) => setError(e.message))
  }, [dq, country, department, page])

  useEffect(load, [load])
  useEffect(() => { api.filters().then(setFilters).catch((e) => setError(e.message)) }, [])

  const filterChange = (set: (v: string) => void) => (v: string) => { set(v); setPage(1) }

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Employees {meta && <Typography component="span" color="text.secondary">({meta.total.toLocaleString()})</Typography>}
        </Typography>
        <Button variant="contained" onClick={() => setEditing('new')}>Add employee</Button>
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField label="Search name, email or ID" value={q} sx={{ flex: 1 }}
          onChange={(e) => filterChange(setQ)(e.target.value)} />
        <TextField select label="Country" value={country} sx={{ minWidth: 200 }}
          onChange={(e) => filterChange(setCountry)(e.target.value)}>
          <MenuItem value="">All</MenuItem>
          {filters.countries.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField select label="Department" value={department} sx={{ minWidth: 200 }}
          onChange={(e) => filterChange(setDepartment)(e.target.value)}>
          <MenuItem value="">All</MenuItem>
          {filters.departments.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell><TableCell>Name</TableCell><TableCell>Email</TableCell>
              <TableCell>Country</TableCell><TableCell>Department</TableCell><TableCell>Title</TableCell>
              <TableCell align="right">Current salary</TableCell><TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((e) => (
              <TableRow key={e.id} hover>
                <TableCell>{e.employee_number}</TableCell><TableCell>{e.full_name}</TableCell>
                <TableCell>{e.email}</TableCell><TableCell>{e.country}</TableCell>
                <TableCell>{e.department}</TableCell><TableCell>{e.job_title}</TableCell>
                <TableCell align="right">
                  {e.salary ? formatMoney(e.salary.amount_cents, e.salary.currency) : '—'}
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => setSalaryFor(e)}>Salary</Button>
                  <Button size="small" onClick={() => setEditing(e)}>Edit</Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={8} align="center">No employees found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Box display="flex" justifyContent="center">
        <Pagination count={meta?.total_pages ?? 1} page={page} onChange={(_, p) => setPage(p)} />
      </Box>
      {editing && (
        <EmployeeDialog employee={editing === 'new' ? null : editing} filters={filters}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
      )}
      {salaryFor && <SalaryDialog employee={salaryFor} onClose={() => { setSalaryFor(null); load() }} />}
    </Stack>
  )
}
