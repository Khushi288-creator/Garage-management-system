import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CustomerForm from './CustomerForm';

describe('CustomerForm', () => {
  test('renders form fields', () => {
    render(<CustomerForm onSubmit={() => undefined} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
  });

  test('shows validation errors', async () => {
    const user = userEvent.setup();
    render(<CustomerForm onSubmit={() => undefined} />);
    await user.click(screen.getByRole('button', { name: /create customer/i }));
    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument();
  });
});
