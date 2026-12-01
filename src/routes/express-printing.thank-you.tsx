import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/express-printing/thank-you")({
  head: () => ({
    meta: [
      { title: "Express Printing Request Received — Puregold Prints" },
      { name: "description", content: "Your express printing request has been saved. WhatsApp is opening so you can send your design." },
      { property: "og:title", content: "Express Printing Request Received — Puregold Prints" },
      { property: "og:description", content: "Your express printing request has been saved. WhatsApp is opening so you can send your design." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ExpressThankYou,
});

function ExpressThankYou() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20 text-center sm:py-28">
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">You're all set!</h1>
      <p className="mt-6 text-base leading-relaxed text-muted-foreground">We are opening WhatsApp so you can send us your design right now. Please save this number so our message doesn't get lost in your requests folder!</p>
      <p className="mt-12 text-xs uppercase tracking-[0.25em] text-muted-foreground">Puregold Prints</p>
    </main>
  );
}
