import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="empty-state animate-fade-in">
      {Icon && (
        <div className="empty-state-icon">
          <Icon className="w-6 h-6 text-ink-soft" />
        </div>
      )}
      <h3 className="text-base font-display font-semibold text-ink">{title}</h3>
      {description && <p className="text-sm text-ink-muted mt-1 max-w-sm">{description}</p>}
      {(actionLabel && (actionTo || onAction)) && (
        <div className="mt-4">
          {actionTo ? (
            <Link to={actionTo} className="admin-btn-primary px-4 py-2.5 text-sm">
              {actionLabel}
            </Link>
          ) : (
            <button onClick={onAction} className="admin-btn-primary px-4 py-2.5 text-sm">
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
