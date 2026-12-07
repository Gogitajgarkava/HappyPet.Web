import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Card, CardHeader, PageHeader } from '../components/ui'

const meta: Meta = { title: 'UI/Card' }
export default meta

export const WithHeader: StoryObj = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader title="ბელა" description="ძაღლი, 3 წლის" action={<Button size="sm">რედაქტირება</Button>} />
    </Card>
  ),
}

export const PageTitle: StoryObj = {
  render: () => (
    <PageHeader title="ჩემი ცხოველები" description="ყველა შენი ცხოველი ერთ სივრცეში." action={<Button>+ დამატება</Button>} />
  ),
}
