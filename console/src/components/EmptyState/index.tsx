import type { ReactNode } from "react";
import styles from "./index.module.less";

export type EmptyStateSize = "default" | "compact";
export type EmptyStateVariant = "plain" | "page";

export interface EmptyStateProps {
  /** Optional leading icon, rendered inside a muted circle. */
  icon?: ReactNode;
  /** Short label chip above the title. */
  badge?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Primary / secondary actions, rendered in a centered row. */
  actions?: ReactNode;
  size?: EmptyStateSize;
  /** `page` fills the available content area and centers vertically. */
  variant?: EmptyStateVariant;
  className?: string;
}

/**
 * Shared empty state: muted icon, 14px title, 12.5px description, optional
 * actions. Keep copy short — one sentence of guidance, not a tutorial.
 */
export function EmptyState({
  icon,
  badge,
  title,
  description,
  actions,
  size = "default",
  variant = "plain",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={[
        styles.root,
        styles[variant],
        size === "compact" ? styles.compact : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
    >
      {badge ? <span className={styles.badge}>{badge}</span> : null}
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <h3 className={styles.title}>{title}</h3>
      {description ? <p className={styles.description}>{description}</p> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}

export default EmptyState;
