/**
 * Compatibility re-export.
 *
 * These helpers used to live here; they now belong to the design system in
 * `src/components/ui`. Import from there in new code — this file exists so
 * pages that have not been migrated yet keep working.
 */
export {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  StatusBadge,
  StatCard,
  Pagination,
  EmptyState,
  FilterBar,
  TableWrapper,
  Th,
  Td,
} from './ui'
