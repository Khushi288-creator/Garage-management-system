import { FormEvent, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Box, Button, Grid, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { reset, updatePassword, updateProfile } from '../store/slices/authSlice';
import { fetchSettings, saveSettings } from '../store/slices/garageSlice';
import { AppDispatch, RootState } from '../store/store';
import { CURRENCIES, canEditSettings } from '../utils/constants';

const Settings = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isError, isSuccess, message } = useSelector((state: RootState) => state.auth);
  const settings = useSelector((state: RootState) => state.garage.settings);
  const [profile, setProfile] = useState({ username: user?.username || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [garage, setGarage] = useState({
    garageName: 'Apex Garage',
    phone: '',
    email: '',
    address: '',
    currency: 'USD',
    taxRate: 0,
  });

  useEffect(() => {
    dispatch(fetchSettings());
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  useEffect(() => {
    if (settings) {
      setGarage({
        garageName: settings.garageName,
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        currency: settings.currency || 'USD',
        taxRate: settings.taxRate || 0,
      });
    }
  }, [settings]);

  const saveProfile = (event: FormEvent) => {
    event.preventDefault();
    dispatch(updateProfile(profile));
  };

  const savePassword = (event: FormEvent) => {
    event.preventDefault();
    dispatch(updatePassword(passwords));
    setPasswords({ currentPassword: '', newPassword: '' });
  };

  const saveGarage = (event: FormEvent) => {
    event.preventDefault();
    dispatch(saveSettings({ ...garage, taxRate: Number(garage.taxRate) }));
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Settings</Typography>
      {(isError || isSuccess) && message && <Alert severity={isError ? 'error' : 'success'} sx={{ mb: 2 }}>{message}</Alert>}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Profile</Typography>
            <Box component="form" onSubmit={saveProfile}>
              <TextField fullWidth label="Username" margin="normal" value={profile.username} onChange={(event) => setProfile((prev) => ({ ...prev, username: event.target.value }))} required />
              <TextField fullWidth label="Email" type="email" margin="normal" value={profile.email} onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))} required />
              <Typography variant="body2" color="text.secondary">Role: {user?.role}</Typography>
              <Button type="submit" variant="contained" sx={{ mt: 2 }}>Save profile</Button>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Password</Typography>
            <Box component="form" onSubmit={savePassword}>
              <TextField fullWidth label="Current password" type="password" margin="normal" value={passwords.currentPassword} onChange={(event) => setPasswords((prev) => ({ ...prev, currentPassword: event.target.value }))} required />
              <TextField fullWidth label="New password" type="password" margin="normal" value={passwords.newPassword} onChange={(event) => setPasswords((prev) => ({ ...prev, newPassword: event.target.value }))} required />
              <Button type="submit" variant="contained" sx={{ mt: 2 }}>Update password</Button>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Garage</Typography>
            <Box component="form" onSubmit={saveGarage}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}><TextField fullWidth label="Garage name" value={garage.garageName} onChange={(event) => setGarage((prev) => ({ ...prev, garageName: event.target.value }))} disabled={!canEditSettings(user?.role)} /></Grid>
                <Grid item xs={12} md={3}><TextField fullWidth label="Phone" value={garage.phone} onChange={(event) => setGarage((prev) => ({ ...prev, phone: event.target.value }))} disabled={!canEditSettings(user?.role)} /></Grid>
                <Grid item xs={12} md={3}><TextField fullWidth label="Email" value={garage.email} onChange={(event) => setGarage((prev) => ({ ...prev, email: event.target.value }))} disabled={!canEditSettings(user?.role)} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Address" value={garage.address} onChange={(event) => setGarage((prev) => ({ ...prev, address: event.target.value }))} disabled={!canEditSettings(user?.role)} /></Grid>
                <Grid item xs={12} md={4}>
                  <TextField select fullWidth label="Currency" value={garage.currency} onChange={(event) => setGarage((prev) => ({ ...prev, currency: event.target.value }))} disabled={!canEditSettings(user?.role)}>
                    {CURRENCIES.map((currency) => <MenuItem key={currency} value={currency}>{currency}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField fullWidth label="Tax rate %" type="number" value={garage.taxRate} onChange={(event) => setGarage((prev) => ({ ...prev, taxRate: Number(event.target.value) }))} disabled={!canEditSettings(user?.role)} />
                </Grid>
              </Grid>
              {canEditSettings(user?.role) && <Button type="submit" variant="contained" sx={{ mt: 2 }}>Save garage settings</Button>}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
