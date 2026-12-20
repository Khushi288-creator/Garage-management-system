import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { getServices } from '../store/slices/serviceSlice';

export const useServices = (page: number, search: string, limit: number, status = '', priority = '') => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootState) => root.services);

  useEffect(() => {
    dispatch(getServices({ page, search, limit, status, priority }));
  }, [dispatch, page, search, limit, status, priority]);

  return state;
};
