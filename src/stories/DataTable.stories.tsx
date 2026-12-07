import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge, CellStack, DataTable } from '../components/ui'

const meta: Meta = { title: 'UI/DataTable' }
export default meta

export const Rows: StoryObj = {
  render: () => (
    <DataTable
      caption="მომხმარებლები"
      rowKey={(user: { id: number }) => user.id}
      rows={[
        { id: 1, name: 'ნინო ბერიძე', email: 'nino@example.com' },
        { id: 2, name: 'გიორგი ლომიძე', email: 'giorgi@example.com' },
      ]}
      columns={[
        {
          key: 'user',
          header: 'მომხმარებელი',
          cell: (user: { name: string; email: string }) => <CellStack primary={user.name} secondary={user.email} />,
        },
        { key: 'status', header: 'სტატუსი', cell: () => <Badge tone="success">აქტიური</Badge> },
      ]}
    />
  ),
}
