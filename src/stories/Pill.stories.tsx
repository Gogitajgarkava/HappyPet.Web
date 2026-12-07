import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pill } from '../components/ui'

const meta: Meta = { title: 'UI/Pill' }
export default meta

export const Tones: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Pill>დახურული</Pill>
      <Pill tone="brand">ვერიფიცირებული</Pill>
      <Pill tone="accent">სასწრაფო</Pill>
    </div>
  ),
}
