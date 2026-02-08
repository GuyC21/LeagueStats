import './Skeleton.css';

/**
 * SkeletonText - A placeholder for text content while loading
 * @param {Object} props
 * @param {boolean} [props.short] - If true, shows a shorter width
 */
export function SkeletonText({ short = false }) {
  return (
    <div className={`skeleton skeleton-text ${short ? 'short' : ''}`} />
  );
}

/**
 * SkeletonAvatar - A placeholder for avatar/image while loading
 */
export function SkeletonAvatar() {
  return <div className="skeleton skeleton-avatar" />;
}

/**
 * SkeletonCard - A placeholder for a card component while loading
 */
export function SkeletonCard() {
  return <div className="skeleton skeleton-card" />;
}

/**
 * SkeletonRow - A placeholder for a table row (champion list item)
 */
export function SkeletonRow() {
  return (
    <div className="skeleton-row">
      <SkeletonAvatar />
      <SkeletonText />
      <SkeletonText short />
    </div>
  );
}

/**
 * SkeletonTable - Multiple skeleton rows to simulate a loading table
 * @param {Object} props
 * @param {number} [props.rows=5] - Number of skeleton rows to display
 */
export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="skeleton-table">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export default {
  SkeletonText,
  SkeletonAvatar,
  SkeletonCard,
  SkeletonRow,
  SkeletonTable,
};
