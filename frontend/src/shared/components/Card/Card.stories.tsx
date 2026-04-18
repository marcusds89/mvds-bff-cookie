import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from './Card'

const meta: Meta<typeof Card> = {
  title: 'Design System/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/card.md',
      },
    },
  },
  argTypes: {
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Card>

export const Default: Story = {
  args: { children: 'Conteudo do card' },
}

export const Elevated: Story = {
  args: { elevated: true, children: 'Card elevado' },
}

export const LargePadding: Story = {
  args: { padding: 'lg', elevated: true, children: 'Card com padding grande' },
}

export const NoPadding: Story = {
  args: { padding: 'none', children: 'Card sem padding' },
}
