import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta: Meta<typeof Button> = {
  title: 'Design System/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/button.md',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'destructive'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Primary: Story = {
  args: { variant: 'primary', children: 'Entrar' },
}

export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Cancelar' },
}

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Fechar' },
}

export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Excluir' },
}

export const Loading: Story = {
  args: { variant: 'primary', loading: true, children: 'Conectando...' },
}

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true, children: 'Entrar' },
}

export const FullWidth: Story = {
  args: { variant: 'primary', size: 'lg', fullWidth: true, children: 'Entrar' },
}

export const Small: Story = {
  args: { variant: 'secondary', size: 'sm', children: 'Sair' },
}

export const Large: Story = {
  args: { variant: 'primary', size: 'lg', children: 'Entrar' },
}
