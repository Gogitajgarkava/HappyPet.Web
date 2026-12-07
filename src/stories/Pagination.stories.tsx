import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from '../components/ui'

const meta: Meta = { title: 'UI/Pagination' }
export default meta

export const Middle: StoryObj = {
  render: () => (
    <Pagination page={2} totalPages={5} totalCount={58} onPageChange={() => {}} />
  ),
}

export const First: StoryObj = {
  render: () => (
    <Pagination page={1} totalPages={3} totalCount={30} onPageChange={() => {}} />
  ),
}
