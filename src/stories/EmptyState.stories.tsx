import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, EmptyState } from '../components/ui'

const meta: Meta = { title: 'UI/EmptyState' }
export default meta

export const WithAction: StoryObj = {
  render: () => (
    <EmptyState title="განცხადება ვერ მოიძებნა" description="შეცვალე ფილტრები." action={<Button size="sm">გასუფთავება</Button>} />
  ),
}
