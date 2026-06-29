import { HTMLAttributes, ReactNode } from "react";

type ContentWrapperProps = HTMLAttributes<HTMLDivElement> & {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  contentClassName?: string;
};

export function ContentWrapper({
  title,
  subtitle,
  actions,
  children,
  className = "",
  contentClassName = "",
  ...props
}: ContentWrapperProps) {
  return (
    <div
      className={`mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-8 ${className}`}
      {...props}
    >
      {(title || subtitle || actions) && (
        <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            {title && (
              <h1 className="break-words font-title text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="font-subtitle mt-2 max-w-2xl break-words text-base text-zinc-500 dark:text-zinc-400">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
              {actions}
            </div>
          )}
        </header>
      )}

      <div className={`min-w-0 ${contentClassName}`}>{children}</div>
    </div>
  );
}
