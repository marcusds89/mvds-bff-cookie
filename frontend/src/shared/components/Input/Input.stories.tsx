import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta: Meta<typeof Input> = {
  title: 'Design System/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/input.md',
      },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'password'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: { placeholder: 'Digite aqui', 'aria-label': 'Campo padrao' },
}

export const WithError: Story = {
  args: { error: 'Informe um e-mail valido.', id: 'email', 'aria-label': 'E-mail' },
}

export const Password: Story = {
  args: { type: 'password', id: 'password', 'aria-label': 'Senha', placeholder: 'Sua senha' },
}

export const Disabled: Story = {
  args: { disabled: true, value: 'Valor fixo', 'aria-label': 'Campo desabilitado' },
}

export const Small: Story = {
  args: { size: 'sm', placeholder: 'Compacto', 'aria-label': 'Campo pequeno' },
}

export const Large: Story = {
  args: { size: 'lg', placeholder: 'Grande', 'aria-label': 'Campo grande' },
}
