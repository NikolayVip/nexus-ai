import { useEffect } from 'react';

interface DemoToastProps {
  open: boolean;
  onClose: () => void;
  message: string;
}

export default function DemoToast({ open, onClose, message }: DemoToastProps) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(timer);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
