import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BuildIcon from '@mui/icons-material/Build';
import SettingsIcon from '@mui/icons-material/Settings';

const drawerWidth = 260;

const links = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
  { label: 'Customers', path: '/customers', icon: <PeopleIcon /> },
  { label: 'Vehicles', path: '/vehicles', icon: <DirectionsCarIcon /> },
  { label: 'Service Requests', path: '/service-requests', icon: <BuildIcon /> },
  { label: 'Settings', path: '/settings', icon: <SettingsIcon /> },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const DrawerContent = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Box sx={{ height: '100%', bgcolor: '#0B1F33', color: 'white' }}>
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Typography variant="overline" sx={{ color: '#E39B2B', letterSpacing: 1.6 }}>
          Apex Garage
        </Typography>
        <Typography variant="h6">Management</Typography>
      </Box>
      <List sx={{ px: 1.5 }}>
        {links.map((link) => {
          const selected = link.path === '/' ? location.pathname === '/' : location.pathname.startsWith(link.path);
          return (
            <ListItemButton
              key={link.path}
              selected={selected}
              onClick={() => navigate(link.path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: 'white',
                '&.Mui-selected': { bgcolor: 'rgba(227,155,43,0.18)' },
                '&.Mui-selected:hover': { bgcolor: 'rgba(227,155,43,0.28)' },
              }}
            >
              <ListItemIcon sx={{ color: selected ? '#E39B2B' : 'rgba(255,255,255,0.75)', minWidth: 40 }}>
                {link.icon}
              </ListItemIcon>
              <ListItemText primary={link.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
};

const Sidebar = ({ mobileOpen, onClose }: SidebarProps) => (
  <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
    <Drawer
      variant="temporary"
      open={mobileOpen}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth, border: 0 } }}
    >
      <DrawerContent />
    </Drawer>
    <Drawer
      variant="permanent"
      sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, border: 0 } }}
      open
    >
      <DrawerContent />
    </Drawer>
  </Box>
);

export default Sidebar;
export { drawerWidth };
