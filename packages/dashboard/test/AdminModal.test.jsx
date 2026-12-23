import { fireEvent, render, screen } from '@testing-library/react';
import { AdminModal } from '../dist/index.js';


describe('AdminModal', () => {
  it('is a dialog named by its title, so screen readers say what opened', () => {
    const onClose = vi.fn();
    render(<AdminModal isOpen onClose={onClose} title="Edit the gift"><p>Its name</p></AdminModal>);
    const dialog = screen.getByRole('dialog', { name: 'Edit the gift' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('draws nothing while closed', () => {
    render(<AdminModal isOpen={false} onClose={() => {}} title="Edit the gift" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
