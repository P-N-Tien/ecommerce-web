import React from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

interface PageHeaderProps {
  section?: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
}

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return <main className={`w-full space-y-4 px-6 py-6 ${className}`}>{children}</main>;
}

export function PageHeader({ section, title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row">
      <div className="space-y-1">
        {section && <p className="text-sm font-medium text-muted-foreground">{section}</p>}
        <h4 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h4>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex items-end justify-end gap-2">{action}</div>}
    </header>
  );
}
