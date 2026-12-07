import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import { Link, Route, Routes } from 'react-router-dom'
import EmployeesPage from './pages/EmployeesPage'

export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>ACME Salary Management</Typography>
          <Button color="inherit" component={Link} to="/">Employees</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl"><Box py={3}>
        <Routes>
          <Route path="/" element={<EmployeesPage />} />
        </Routes>
      </Box></Container>
    </>
  )
}
