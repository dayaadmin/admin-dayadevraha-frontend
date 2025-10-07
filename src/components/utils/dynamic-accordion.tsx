'use client';

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

interface AccordionData {
  id: string;
  title: string;
  content: string;
}

interface DynamicAccordionProps extends VariantProps<typeof accordionVariants> {
  items: AccordionData[];
}

const accordionVariants = cva(
  'transition-colors duration-300', // Shared styles
  {
    variants: {
      color: {
        default: 'text-white hover:text-gray-200',
        gray: 'text-gray-700 hover:text-gray-900',
      },
    },
    defaultVariants: {
      color: 'default',
    },
  },
);

export default function DynamicAccordion({
  items,
  color,
}: DynamicAccordionProps) {
  return (
    <Accordion type="single" collapsible>
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          {/* Accordion Title with Variant */}
          <AccordionTrigger
            className={cn(
              accordionVariants({ color }),
              'flex items-center justify-between py-4 text-sm font-medium sm:text-base md:text-lg',
            )}
          >
            {item.title}
          </AccordionTrigger>

          {/* Accordion Content with Variant */}
          <AccordionContent
            className={cn(
              accordionVariants({ color }),
              'data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm sm:text-base md:text-lg',
            )}
          >
            <div className="pt-0 pb-4">{item.content}</div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
