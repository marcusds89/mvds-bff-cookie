import type { Meta, StoryObj } from '@storybook/react-vite'
import { Topbar } from './Topbar'

const meta: Meta<typeof Topbar> = {
  title: 'Design System/Topbar',
  component: Topbar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/topbar.md',
      },
    },
    layout: 'fullscreen',
  },
}

export default meta
type Story = StoryObj<typeof Topbar>

export const Default: Story = {
  args: {
    left: <span className="text-sm font-medium">MVDS Cookie</span>,
    right: <span className="text-sm">Dev Portal</span>,
  },
}

export const WithCenter: Story = {
  args: {
    left: <span className="text-sm font-medium">MVDS Cookie</span>,
    center: <span className="text-sm">Navegacao</span>,
    right: <span className="text-sm">Sair</span>,
  },
}

export const NonSticky: Story = {
  args: {
    sticky: false,
    left: <span className="text-sm font-medium">MVDS Cookie</span>,
    right: <span className="text-sm">Dev</span>,
  },
}
