import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { getCustomers } from '../store/slices/customerSlice';

export const useCustomers = (page: number, search: string, limit: number) => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootState) => root.customers);

  useEffect(() => {
    dispatch(getCustomers({ page, search, limit }));
  }, [dispatch, page, search, limit]);

  return state;
};
