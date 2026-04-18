import type { Meta, StoryObj } from '@storybook/react-vite'
import { Label } from './Label'

const meta: Meta<typeof Label> = {
  title: 'Design System/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/label.md',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Label>

export const Default: Story = {
  args: { htmlFor: 'email', children: 'E-mail' },
}

export const Required: Story = {
  args: { htmlFor: 'password', required: true, children: 'Senha' },
}

export const VisuallyHidden: Story = {
  args: { htmlFor: 'search', visuallyHidden: true, children: 'Buscar' },
}

export const SmallSize: Story = {
  args: { htmlFor: 'note', size: 'sm', children: 'Observacao' },
}
