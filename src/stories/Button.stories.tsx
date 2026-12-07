import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../components/ui'

const meta: Meta = { title: 'UI/Button' }
export default meta

export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>შენახვა</Button>
      <Button variant="secondary">გაუქმება</Button>
      <Button variant="subtle">დეტალები</Button>
      <Button variant="ghost">უკან</Button>
      <Button variant="danger">წაშლა</Button>
    </div>
  ),
}

export const Sizes: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">პატარა</Button>
      <Button>საშუალო</Button>
      <Button size="lg">დიდი</Button>
    </div>
  ),
}

export const States: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading>ინახება</Button>
      <Button disabled>გამორთული</Button>
    </div>
  ),
}
