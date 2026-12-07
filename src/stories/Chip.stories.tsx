import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chip } from '../components/ui'

const meta: Meta = { title: 'UI/Chip' }
export default meta

export const Filters: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Chip selected onClick={() => {}}>ყველა</Chip>
      <Chip selected={false} onClick={() => {}}>ძაღლი</Chip>
      <Chip selected={false} onClick={() => {}}>კატა</Chip>
    </div>
  ),
}
