import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center p-8">
    <div className="spinner"></div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => (
  <div className="skeleton-table">
    <div className="skeleton-header"></div>
    {[...Array(rows)].map((_, i) => (
      <div key={i} className="skeleton-row">
        {[...Array(cols)].map((_, j) => (
          <div key={j} className="skeleton-cell"></div>
        ))}
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{ message: string; icon?: React.ReactNode }> = ({ message, icon }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <p className="empty-state-message">{message}</p>
  </div>
);
