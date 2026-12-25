import { CaretDown } from '@phosphor-icons/react/dist/ssr';

/** One question as a native disclosure: keyboard and screen-reader behaviour come from the browser. */
export function FaqItem({ question, answer, id }: { question: string; answer: string; id?: string }) {
  return (
    <details id={id} className="group border-b border-hairline">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-title-md text-ink hover:underline hover:underline-offset-4 [&::-webkit-details-marker]:hidden">
        {question}
        <CaretDown className="size-4 shrink-0 text-muted transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="max-w-[65ch] pb-5 text-body-md text-body">{answer}</p>
    </details>
  );
}
