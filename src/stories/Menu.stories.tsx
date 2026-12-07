import type { Meta, StoryObj } from '@storybook/react-vite'
import { MoreHorizontal } from 'lucide-react'
import { IconButton, Menu } from '../components/ui'

const meta: Meta = { title: 'UI/Menu' }
export default meta

export const Actions: StoryObj = {
  render: () => (
    <div className="flex h-40 justify-end">
      <Menu
        label="მოქმედებები"
        trigger={
          <IconButton label="მოქმედებები">
            <MoreHorizontal aria-hidden />
          </IconButton>
        }
        items={[
          { label: 'რედაქტირება', onSelect: () => {} },
          { label: 'წაშლა', tone: 'danger', onSelect: () => {} },
        ]}
      />
    </div>
  ),
}
