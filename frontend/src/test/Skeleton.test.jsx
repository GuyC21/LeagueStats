import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkeletonText, SkeletonAvatar, SkeletonRow, SkeletonTable } from '../components/Skeleton';

describe('Skeleton Components', () => {
  describe('SkeletonText', () => {
    it('renders with skeleton class', () => {
      const { container } = render(<SkeletonText />);
      expect(container.firstChild).toHaveClass('skeleton', 'skeleton-text');
    });

    it('renders with short class when short prop is true', () => {
      const { container } = render(<SkeletonText short />);
      expect(container.firstChild).toHaveClass('short');
    });
  });

  describe('SkeletonAvatar', () => {
    it('renders with correct classes', () => {
      const { container } = render(<SkeletonAvatar />);
      expect(container.firstChild).toHaveClass('skeleton', 'skeleton-avatar');
    });
  });

  describe('SkeletonRow', () => {
    it('renders avatar and text placeholders', () => {
      const { container } = render(<SkeletonRow />);
      expect(container.querySelector('.skeleton-avatar')).toBeInTheDocument();
      expect(container.querySelectorAll('.skeleton-text').length).toBeGreaterThan(0);
    });
  });

  describe('SkeletonTable', () => {
    it('renders 5 rows by default', () => {
      const { container } = render(<SkeletonTable />);
      expect(container.querySelectorAll('.skeleton-row')).toHaveLength(5);
    });

    it('renders custom number of rows', () => {
      const { container } = render(<SkeletonTable rows={3} />);
      expect(container.querySelectorAll('.skeleton-row')).toHaveLength(3);
    });
  });
});
