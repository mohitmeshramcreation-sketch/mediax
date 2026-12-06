import type {BreadcrumbItem} from '../../shared/seoRegistry';
import type {AppRoute} from './Header';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (route: AppRoute) => void;
}

export function Breadcrumbs({items, onNavigate}: BreadcrumbsProps) {
  if (items.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-label-md font-label">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.path} className="inline-flex items-center gap-1.5">
            {idx > 0 && (
              <span className="text-on-surface-variant/60" aria-hidden="true">
                /
              </span>
            )}
            {isLast ? (
              <span aria-current="page" className="text-on-surface font-medium">
                {item.name}
              </span>
            ) : (
              <a
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path as AppRoute);
                }}
                className="text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                {item.name}
              </a>
            )}
          </span>
        );
      })}
    </nav>
  );
}
