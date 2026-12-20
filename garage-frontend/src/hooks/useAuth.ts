import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

export const useAuth = () => {
  const { user, isLoading, token } = useSelector((state: RootState) => state.auth);
  return { user, loading: isLoading, token };
};
