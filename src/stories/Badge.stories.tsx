import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge, StatusBadge, RoleBadge } from '../components/ui'

const meta: Meta = { title: 'UI/Badge' }
export default meta

export const Tones: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="success">აქტიური</Badge>
      <Badge tone="warning">მოლოდინში</Badge>
      <Badge tone="danger">დაბლოკილი</Badge>
      <Badge tone="info">ინფო</Badge>
      <Badge tone="neutral">სხვა</Badge>
    </div>
  ),
}

export const Status: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <StatusBadge status="Active" />
      <StatusBadge status="Pending" />
      <RoleBadge role="Shelter" />
    </div>
  ),
}
