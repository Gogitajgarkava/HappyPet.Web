import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from '../components/ui'

const meta: Meta = { title: 'UI/SearchField' }
export default meta

export const Empty: StoryObj = {
  render: () => (
    <SearchField label="ძიება" placeholder="სახელი, ჯიში…" value="" onChange={() => {}} />
  ),
}

export const Filled: StoryObj = {
  render: () => (
    <SearchField label="ძიება" value="ბელა" onChange={() => {}} />
  ),
}
