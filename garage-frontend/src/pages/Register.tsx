import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { register, reset } from '../store/slices/authSlice';
import { AppDispatch, RootState } from '../store/store';
import { ROLES } from '../utils/constants';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'receptionist' });
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, isError, message } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (user) navigate('/');
    return () => {
      dispatch(reset());
    };
  }, [user, navigate, dispatch]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    dispatch(register(formData));
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div>
          <Typography variant="overline" sx={{ color: '#E39B2B' }}>Join the desk</Typography>
          <h1>Create a staff account for the garage.</h1>
        </div>
        <Typography>Roles control who can edit customers, vehicles, and settings.</Typography>
      </section>
      <section className="auth-panel">
        <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 440, border: '1px solid #E6EBF0' }}>
          <Typography variant="h4" gutterBottom>Register</Typography>
          {isError && <Alert severity="error" sx={{ mb: 2 }}>{message}</Alert>}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth label="Username" value={formData.username} onChange={(event) => setFormData((prev) => ({ ...prev, username: event.target.value }))} margin="normal" required />
            <TextField fullWidth label="Email" type="email" value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} margin="normal" required />
            <TextField fullWidth label="Password" type="password" value={formData.password} onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))} margin="normal" required />
            <TextField select fullWidth label="Role" value={formData.role} onChange={(event) => setFormData((prev) => ({ ...prev, role: event.target.value }))} margin="normal">
              {ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
            </TextField>
            <Button type="submit" fullWidth variant="contained" disabled={isLoading} sx={{ mt: 3, mb: 2 }}>
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Create account'}
            </Button>
            <Typography variant="body2" textAlign="center">
              Already registered? <Link to="/login">Login</Link>
            </Typography>
          </Box>
        </Paper>
      </section>
    </div>
  );
};

export default Register;
