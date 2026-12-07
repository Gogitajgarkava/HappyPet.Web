/**
 * HappyPet design system.
 *
 * Everything here is built on the semantic tokens in src/index.css
 * (`bg`, `surface`, `line`, `fg`, `brand`, `success`/`warning`/`danger`/`info`)
 * rather than raw Tailwind colors, which is what makes light and dark mode
 * work without per-component overrides. Prefer adding a token over reaching
 * for a palette color in a page.
 */

export { cn, toneSurface, toneText, type Tone } from './utils'
export {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatRelative,
} from './format'

export {
  Button,
  ButtonLink,
  IconButton,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from './Button'
export {
  Input,
  Textarea,
  Select,
  Field,
  SearchInput,
  controlClass,
  inputClass,
} from './Input'
export { Card, CardHeader, PageHeader, FilterBar } from './Card'
export { Badge, StatusBadge, RoleBadge } from './Badge'
export { Alert, ErrorState } from './Alert'
export {
  Skeleton,
  SkeletonText,
  StatCardSkeleton,
  StatGridSkeleton,
  TableSkeleton,
  CardSkeleton,
  Spinner,
} from './Skeleton'
export { ToastProvider, useToast } from './Toast'
export { Modal, ConfirmDialog } from './Modal'
export { Menu, SegmentedControl, type MenuItem } from './Menu'
export { DataTable, CellStack, EmptyState, type Column } from './DataTable'
export { Pagination } from './Pagination'
export { StatCard, StatGrid } from './StatCard'
export {
  SoftCard,
  Pill,
  SoftSection,
} from './Soft'
export { BrowseResults, CardGridSkeleton } from './Browse'
export { InfoRow, InfoList, DetailError } from './Detail'
export { TableWrapper, Th, Td } from './Table'
export { Chip } from './Chip'
export { SearchField } from './SearchField'
