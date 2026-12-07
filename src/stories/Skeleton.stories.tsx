import type { Meta, StoryObj } from '@storybook/react-vite'
import { CardSkeleton, Skeleton, SkeletonText, Spinner } from '../components/ui'

const meta: Meta = { title: 'UI/Skeleton' }
export default meta

export const Loading: StoryObj = {
  render: () => (
    <div className="grid max-w-md gap-3">
      <Skeleton className="h-24 w-full" />
      <SkeletonText lines={3} />
      <CardSkeleton />
      <Spinner label="იტვირთება…" />
    </div>
  ),
}
