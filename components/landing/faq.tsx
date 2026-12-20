import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const FAQS = [
  {
    q: "Is my appointment confirmed right after I book?",
    a: "Your booking starts as a request. Dr. Reyes reviews it and approves it, usually within the same day. You'll see the status change on your dashboard.",
  },
  {
    q: "Can I reschedule or cancel?",
    a: "Yes. Open Appointments, choose the visit, then tap Reschedule or Cancel. Rescheduled requests go back to the doctor for approval, and your previous time is kept for reference.",
  },
  {
    q: "What if the doctor is out or on leave?",
    a: "The live status at the top of the booking page tells you. You can still send a request for a future date, and the clinic will confirm once the doctor is back.",
  },
  {
    q: "Do you accept HMO cards?",
    a: "We accept most major HMO cards for check-ups, cleaning and consultation. Bring your card and a valid ID on your visit.",
  },
  {
    q: "How much do treatments cost?",
    a: "Each service lists a price range. The final cost depends on your case, and the doctor will walk you through it before any treatment.",
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">
            FAQ
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            Questions, answered
          </h2>
          <p className="text-muted-foreground">
            Can&apos;t find what you need? Call us and our front desk will be happy to
            help.
          </p>
        </div>
        <Accordion
          type="single"
          collapsible
          className="rounded-2xl bg-card px-5 shadow-soft ring-1 ring-brand-navy/6"
        >
          {FAQS.map((item, index) => (
            <AccordionItem key={item.q} value={`item-${index}`}>
              <AccordionTrigger className="py-5 text-base font-semibold text-brand-navy">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
