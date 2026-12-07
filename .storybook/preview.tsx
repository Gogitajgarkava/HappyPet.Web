import type { Decorator, Preview } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { ToastProvider } from '../src/components/ui'
import '../src/i18n'
import '../src/index.css'

const withApp: Decorator = (Story, context) => {
  document.documentElement.classList.toggle('dark', context.globals.theme === 'dark')
  return (
    <ToastProvider>
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    </ToastProvider>
  )
}

const preview: Preview = {
  decorators: [withApp],
  globalTypes: {
    theme: {
      description: 'Light or dark',
      toolbar: { title: 'Theme', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light' },
}

export default preview
