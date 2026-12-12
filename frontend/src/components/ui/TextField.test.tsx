import { fireEvent, render, screen } from '@testing-library/react';
import { TextField } from './TextField';

describe('TextField', () => {
  it('stops a number from changing when the page is scrolled over it', () => {
    render(<TextField label="Seats" type="number" defaultValue="200" />);
    const input = screen.getByLabelText('Seats');
    input.focus();

    fireEvent.wheel(input);

    expect(input).not.toHaveFocus();
  });
});
