import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatCard, StatGrid } from '../components/ui'

const meta: Meta = { title: 'UI/StatCard' }
export default meta

export const Grid: StoryObj = {
  render: () => (
    <StatGrid>
      <StatCard label="მომხმარებლები" value={128} />
      <StatCard label="თავშესაფრები" value={7} hint="5 ვერიფიცირებული" />
      <StatCard label="დაბლოკილი" value={2} tone="danger" />
    </StatGrid>
  ),
}
