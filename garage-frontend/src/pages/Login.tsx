import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Box, Button, CircularProgress, Paper, TextField, Typography } from '@mui/material';
import { login, reset } from '../store/slices/authSlice';
import { AppDispatch, RootState } from '../store/store';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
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
    dispatch(login(formData));
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div>
          <Typography variant="overline" sx={{ color: '#E39B2B' }}>Workshop OS</Typography>
          <h1>Keep every bay, vehicle, and invoice moving.</h1>
        </div>
        <Typography>Sample admin: admin@garage.com / Admin@123</Typography>
      </section>
      <section className="auth-panel">
        <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 440, border: '1px solid #E6EBF0' }}>
          <Typography variant="h4" gutterBottom>Sign in</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>Garage Management System</Typography>
          {isError && <Alert severity="error" sx={{ mb: 2 }}>{message}</Alert>}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} margin="normal" required />
            <TextField fullWidth label="Password" name="password" type="password" value={formData.password} onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))} margin="normal" required />
            <Button type="submit" fullWidth variant="contained" disabled={isLoading} sx={{ mt: 3, mb: 2 }}>
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>
            <Typography variant="body2" textAlign="center">
              Don&apos;t have an account? <Link to="/register">Register here</Link>
            </Typography>
          </Box>
        </Paper>
      </section>
    </div>
  );
};

export default Login;
