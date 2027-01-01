"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@szum-tech/design-system";
import { FAQ_ITEMS } from "~/features/marketing/constants";

export function PricingFAQ() {
  return (
    <Accordion className="w-full" collapsible type="single">
      {FAQ_ITEMS.map((item, index) => (
        <AccordionItem key={item.question} value={`faq-${index}`}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>
            <p className="text-body-sm text-muted-foreground">{item.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
