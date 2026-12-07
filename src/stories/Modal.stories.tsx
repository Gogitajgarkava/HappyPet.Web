import type { Meta, StoryObj } from '@storybook/react-vite'
import { ConfirmDialog, Modal } from '../components/ui'

const meta: Meta = { title: 'UI/Modal' }
export default meta

export const Open: StoryObj = {
  render: () => (
    <Modal open onClose={() => {}} title="ცხოველის დამატება" description="შეავსე მონაცემები.">
      <p className="text-sm text-fg-muted">ფორმა აქ იქნება.</p>
    </Modal>
  ),
}

export const Confirm: StoryObj = {
  render: () => (
    <ConfirmDialog open tone="danger" title="წაშლა" description="ნამდვილად გსურს წაშლა?" confirmLabel="წაშლა" onClose={() => {}} onConfirm={() => {}} />
  ),
}
