import { InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface SearchBarProps {
  placeholder: string;
  onChange: (value: string) => void;
}

const SearchBar = ({ placeholder, onChange }: SearchBarProps) => (
  <TextField
    fullWidth
    placeholder={placeholder}
    onChange={(event) => onChange(event.target.value)}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <SearchIcon fontSize="small" />
        </InputAdornment>
      ),
    }}
  />
);

export default SearchBar;
