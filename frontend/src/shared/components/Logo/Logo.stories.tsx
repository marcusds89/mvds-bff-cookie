import type { Meta, StoryObj } from '@storybook/react-vite'
import { Logo } from './Logo'

const meta: Meta<typeof Logo> = {
  title: 'Design System/Logo',
  component: Logo,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Spec: docs/ux/components/logo.md',
      },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    variant: {
      control: 'select',
      options: ['full', 'mark', 'wordmark'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Logo>

export const Full: Story = {
  args: { variant: 'full', size: 'xl' },
}

export const Mark: Story = {
  args: { variant: 'mark', size: 'md' },
}

export const Wordmark: Story = {
  args: { variant: 'wordmark', size: 'md' },
}

export const SmallMark: Story = {
  args: { variant: 'mark', size: 'sm' },
}

export const Decorative: Story = {
  args: { variant: 'full', size: 'lg', decorative: true },
}
