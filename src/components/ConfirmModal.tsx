import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Text } from 'react-typescript-ui';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen, title, description, onConfirm, onCancel, confirmLabel = 'Delete', cancelLabel = 'Cancel',
}) => (
  <Dialog open={isOpen} onClose={onCancel} maxWidth="xs" fullWidth>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <Text color="muted">{description}</Text>
    </DialogContent>
    <DialogActions>
      <Button variant="outline" color="neutral" onClick={onCancel}>{cancelLabel}</Button>
      <Button color={confirmLabel === 'Delete' ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmModal;
