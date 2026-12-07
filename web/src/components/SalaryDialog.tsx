import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, Table,
  TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import { api, ApiError, type Employee, type SalaryRecord } from '../api'
import { formatMoney, toCents } from '../money'

export default function SalaryDialog({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const [history, setHistory] = useState<SalaryRecord[]>([])
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState(employee.salary?.currency ?? 'USD')
  const [effectiveOn, setEffectiveOn] = useState(new Date().toISOString().slice(0, 10))
  const [errors, setErrors] = useState<string[]>([])

  const load = useCallback(() => { api.salaryRecords(employee.id).then((r) => setHistory(r.data)) }, [employee.id])
  useEffect(load, [load])

  async function add() {
    const cents = toCents(amount)
    if (cents === null || cents <= 0) return setErrors(['Enter a valid amount, e.g. 85000 or 85000.50'])
    try {
      await api.addSalary(employee.id, { amount_cents: cents, currency: currency.toUpperCase(), effective_on: effectiveOn })
      setAmount(''); setErrors([]); load()
    } catch (e) {
      setErrors(e instanceof ApiError ? e.errors : ['Something went wrong'])
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Salary: {employee.full_name}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {errors.length > 0 && <Alert severity="error">{errors.join('. ')}</Alert>}
          <Typography variant="subtitle2">Add salary change</Typography>
          <Stack direction="row" spacing={1}>
            <TextField label="Annual amount" value={amount} onChange={(e) => setAmount(e.target.value)} sx={{ flex: 2 }} />
            <TextField label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} sx={{ flex: 1 }}
              slotProps={{ htmlInput: { maxLength: 3 } }} />
            <TextField label="Effective on" type="date" value={effectiveOn} sx={{ flex: 2 }}
              slotProps={{ inputLabel: { shrink: true } }} onChange={(e) => setEffectiveOn(e.target.value)} />
          </Stack>
          <Button variant="contained" onClick={add}>Add</Button>
          <Divider />
          <Typography variant="subtitle2">History</Typography>
          <Table size="small">
            <TableHead><TableRow><TableCell>Effective</TableCell><TableCell align="right">Salary</TableCell></TableRow></TableHead>
            <TableBody>
              {history.map((h) => (
                <TableRow key={h.id}>
                  <TableCell>{h.effective_on}</TableCell>
                  <TableCell align="right">{formatMoney(h.amount_cents, h.currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  )
}
