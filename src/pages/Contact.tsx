import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import ContactForm from "../components/ContactForm";
import { Column, MetaBar, Mono, PageHeader, Reveal } from "@/components/ui/primitives";
import { useSnowSurface } from "@/components/snow/snowStore";
import { channels } from "@/data/site";

type Channel = (typeof channels)[number];

function ChannelRow({ c }: { c: Channel }) {
  const ledge = useSnowSurface<HTMLLIElement>({ maxDepth: 7, seed: 0.5 });
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <li
      ref={ledge}
      className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 border-t border-line py-4"
    >
      <Mono>{c.label}</Mono>
      {c.href ? (
        <a
          href={c.href}
          target={c.href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="truncate text-fg transition-colors hover:text-accent"
        >
          {c.value}
        </a>
      ) : (
        <span className="truncate text-fg">{c.value}</span>
      )}
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${c.label}`}
        className="inline-flex items-center gap-1.5 font-mono text-xs text-faint transition-colors hover:text-fg cursor-pointer"
      >
        {copied ? (
          <>
            <FiCheck size={12} className="text-pine" /> copied
          </>
        ) : (
          <>
            <FiCopy size={12} /> copy
          </>
        )}
      </button>
    </li>
  );
}

const Contact = () => (
  <Column className="pb-10">
    <PageHeader label="02 — contact" title="Let's work together">
      Open to remote contracts and full-time roles. Reach out directly or
      leave a message — I usually reply within a day.
    </PageHeader>

    <Reveal className="mt-14">
      <ul className="border-b border-line">
        {channels.map((c) => (
          <ChannelRow key={c.label} c={c} />
        ))}
      </ul>
    </Reveal>

    <Reveal delay={0.08} className="mt-16">
      <Mono>or send a message</Mono>
      <div className="mt-5">
        <ContactForm />
      </div>
    </Reveal>

    <MetaBar className="mt-20" />
  </Column>
);

export default Contact;
