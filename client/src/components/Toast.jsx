import { useEffect, useState } from 'react';

function Toast({ message, type = 'info', duration = 3000, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose && onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = {
    success: 'bg-green-50 border-l-green-500',
    error: 'bg-red-50 border-l-red-500',
    info: 'bg-blue-50 border-l-blue-500',
  };

  const textColor = {
    success: 'text-green-700',
    error: 'text-red-700',
    info: 'text-blue-700',
  };

  return (
    <div className={`toast ${bgColor[type]} ${textColor[type]}`}>
      <p className="font-medium">{message}</p>
    </div>
  );
}

export default Toast;
