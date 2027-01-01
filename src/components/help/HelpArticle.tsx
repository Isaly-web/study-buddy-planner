import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import type { HelpBlock, HelpSection } from "@/lib/help/content";

export function HelpArticle({ section }: { section: HelpSection }) {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight">{section.title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{section.summary}</p>
      <div className="mt-6 space-y-4 leading-relaxed">
        {section.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
    </article>
  );
}

const CALLOUT = {
  info: { Icon: Info, className: "border-border bg-muted/40" },
  tip: { Icon: Lightbulb, className: "border-primary/30 bg-primary/5" },
  warn: { Icon: AlertTriangle, className: "border-destructive/30 bg-destructive/5" },
};

function Block({ block }: { block: HelpBlock }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "h":
      return <h2 className="pt-2 text-lg font-semibold">{block.text}</h2>;
    case "ul":
    case "ol": {
      const List = block.type;
      return (
        <List className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </List>
      );
    }
    case "callout": {
      const { Icon, className } = CALLOUT[block.tone ?? "info"];
      return (
        <div className={`flex items-start gap-2 rounded-lg border p-3 ${className}`}>
          <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            {block.title && <div className="font-semibold">{block.title}</div>}
            {block.text}
          </div>
        </div>
      );
    }
    case "faq":
      return (
        <dl className="divide-y rounded-lg border">
          {block.items.map((item) => (
            <div key={item.q} className="p-3">
              <dt className="font-semibold">{item.q}</dt>
              <dd className="mt-1 text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      );
  }
}
