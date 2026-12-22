import { AiChat } from "@/components/ai/ai-chat";

export const metadata = { title: "AI Assistant" };

export default function AiAssistantPage() {
  return (
    <section className="py-12 lg:py-16">
      <div className="container-page space-y-8">
        <div className="mx-auto max-w-3xl space-y-3">
          <p className="eyebrow">Harvest Assistant</p>
          <h1 className="heading-lg">Ask, and we will find your harvest</h1>
          <p className="text-muted-foreground">
            Powered by Google Gemini. It only recommends batches that are really
            open on KrishiHaat right now.
          </p>
        </div>
        <AiChat />
      </div>
    </section>
  );
}
