import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from './ConfirmDialog';

function renderDialog(overrides: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) {
  const props = {
    title: 'Cancel this booking?',
    confirmLabel: 'Yes, cancel booking',
    cancelLabel: 'Keep booking',
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    children: '2 tickets will be released.',
    ...overrides,
  };
  render(<ConfirmDialog {...props} />);
  return { props, user: userEvent.setup() };
}

describe('ConfirmDialog', () => {
  it('is an accessible modal dialog that starts on the safe choice', () => {
    renderDialog();

    expect(screen.getByRole('dialog', { name: 'Cancel this booking?' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Keep booking' })).toHaveFocus();
  });

  it('confirms', async () => {
    const { props, user } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    expect(props.onConfirm).toHaveBeenCalledOnce();
  });

  it('closes with Escape', async () => {
    const { props, user } = renderDialog();

    await user.keyboard('{Escape}');

    expect(props.onCancel).toHaveBeenCalledOnce();
  });

  it('cannot be dismissed while the action is running', async () => {
    const { props, user } = renderDialog({ busy: true });

    await user.keyboard('{Escape}');

    expect(props.onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Keep booking' })).toBeDisabled();
  });
});
