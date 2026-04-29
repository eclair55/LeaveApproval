import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getClassName = () => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'badge badge-pending';
      case 'approved':
        return 'badge badge-approved';
      case 'rejected':
        return 'badge badge-rejected';
      default:
        return 'badge';
    }
  };

  return <span className={getClassName()}>{status}</span>;
};
