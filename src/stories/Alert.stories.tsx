import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Button, ErrorState } from '../components/ui'

const meta: Meta = { title: 'UI/Alert' }
export default meta

export const Tones: StoryObj = {
  render: () => (
    <div className="grid max-w-md gap-3">
      <Alert tone="success">ცვლილებები შენახულია.</Alert>
      <Alert tone="warning" title="ყურადღება">ვაქცინაციის ვადა ახლოვდება.</Alert>
      <Alert tone="danger" title="შეცდომა">სერვერთან კავშირი ვერ დამყარდა.</Alert>
    </div>
  ),
}

export const Failed: StoryObj = {
  render: () => (
    <ErrorState title="ვერ ჩაიტვირთა" message="სცადე მოგვიანებით." action={<Button size="sm">ხელახლა ცდა</Button>} />
  ),
}
