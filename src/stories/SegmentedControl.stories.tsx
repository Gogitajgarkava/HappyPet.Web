import type { Meta, StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from '../components/ui'

const meta: Meta = { title: 'UI/SegmentedControl' }
export default meta

export const Language: StoryObj = {
  render: () => (
    <SegmentedControl label="ენა" value="ka" onChange={() => {}} options={[{ value: 'ka', label: 'ქართული' }, { value: 'en', label: 'ENG' }]} />
  ),
}
