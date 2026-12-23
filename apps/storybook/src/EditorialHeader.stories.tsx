import type { Meta, StoryObj } from '@storybook/react';
import { EditorialHeader } from '@nikolayvalev/design-system';

const meta = {
  title: 'Showcase/EditorialHeader',
  component: EditorialHeader,
  tags: ['autodocs', 'experimental'],
  parameters: {
    docs: { description: { component: 'Vision-aware display heading with massive size variant and optional vertical writing mode. Font stack switches with the active VDE theme.' } },
  },
  args: {
    as: 'h1',
    children: 'Designing Atmospheres, Not Interfaces',
    size: 'massive',
    writingMode: 'horizontal',
  },
  argTypes: {
    as: {
      control: 'radio',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md', 'lg', 'massive'],
    },
    writingMode: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
  },
  render: args => (
    <div className="mx-auto flex min-h-[340px] max-w-[960px] items-center justify-center">
      <EditorialHeader {...args} />
    </div>
  ),
} satisfies Meta<typeof EditorialHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const VerticalMassive: Story = {
  args: {
    writingMode: 'vertical',
    size: 'massive',
  },
  render: args => (
    <div className="mx-auto flex min-h-[440px] max-w-[960px] items-center justify-center">
      <EditorialHeader {...args} />
    </div>
  ),
};
