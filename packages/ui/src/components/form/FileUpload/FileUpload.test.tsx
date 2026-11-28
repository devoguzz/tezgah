import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FileUpload } from './FileUpload';

describe('FileUpload', () => {
  it('uploads files via input and drag-and-drop and removes preview item', async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    render(<FileUpload label="Ürün Görselleri" onFilesChange={onFilesChange} />);

    const input = screen.getByLabelText(/Ürün Görselleri/i);
    const file = new File(['content'], 'sise-500ml.png', { type: 'image/png' });
    await user.upload(input, file);
    expect(screen.getByText('sise-500ml.png')).toBeInTheDocument();

    const dropzone = screen.getByText(/Ürün görseli seçin/i).parentElement;
    if (!dropzone) throw new Error('Dropzone not found');
    fireEvent.dragOver(dropzone);
    fireEvent.dragLeave(dropzone);
    fireEvent.drop(dropzone, { dataTransfer: { files: [new File(['b'], 'teneke-2l.png')] } });
    expect(screen.getByText('teneke-2l.png')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'sise-500ml.png görselini kaldır' }));
    expect(screen.queryByText('sise-500ml.png')).not.toBeInTheDocument();
  });
});
