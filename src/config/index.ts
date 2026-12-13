import { ArrowDownToLine, CheckCircle, Leaf } from 'lucide-react';

export const perks = [
  {
    name: 'Instant Delivery',
    Icon: ArrowDownToLine,
    description:
      'Get your assets delivered to your inbox in seconds and download them instantly.',
  },
  {
    name: 'Guaranteed Quality',
    Icon: CheckCircle,
    description:
      'Every asset on our platform is verified by our team to ensure our highest quality standards.',
  },
  {
    name: 'For the Planet',
    Icon: Leaf,
    description:
      'We plant a tree for every 100 assets sold on our platform. Help us make the world a better place.',
  },
];

export const PRODUCT_CATEGORIES = [
  {
    label: 'Learning Resources',
    value: 'learning_resources' as const,
    featured: [
      {
        name: 'Coding Handbooks',
        href: '/products?category=learning_resources',
        imageSrc: '/nav/learning-handbooks.webp',
      },
      {
        name: 'Interview Prep',
        href: '/products?category=learning_resources',
        imageSrc: '/nav/learning-interview.webp',
      },
      {
        name: 'Study Guides',
        href: '/products?category=learning_resources',
        imageSrc: '/nav/learning-guides.webp',
      },
    ],
  },

  {
    label: 'Educational Tools',
    value: 'educational_tools' as const,
    featured: [
      {
        name: 'Notion Templates',
        href: '/products?category=educational_tools',
        imageSrc: '/nav/tools-notion.webp',
      },
      {
        name: 'Flashcard Packs',
        href: '/products?category=educational_tools',
        imageSrc: '/nav/tools-flashcards.webp',
      },
      {
        name: 'Productivity Planners',
        href: '/products?category=educational_tools',
        imageSrc: '/nav/tools-planners.webp',
      },
    ],
  },
];
