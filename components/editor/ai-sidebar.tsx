"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Bot, Download, FileText, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

const TEXTAREA_MIN_HEIGHT = 40;
const TEXTAREA_MAX_HEIGHT = 128;

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

function resizeComposer(textarea: HTMLTextAreaElement) {
  textarea.style.height = "auto";
  const nextHeight = Math.min(
    Math.max(textarea.scrollHeight, TEXTAREA_MIN_HEIGHT),
    TEXTAREA_MAX_HEIGHT,
  );
  textarea.style.height = `${nextHeight}px`;
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] min-w-0 rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]",
          isUser
            ? "rounded-br-md bg-accent-dim text-copy-primary"
            : "rounded-bl-md border border-surface-border bg-elevated text-copy-secondary",
        )}
      >
        {message.content}
      </div>
    </div>
  );
}

function EmptyChatState({
  onSelectPrompt,
}: {
  onSelectPrompt: (prompt: string) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-5 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-subtle text-ai-text">
        <Bot className="h-8 w-8" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-copy-primary">
          Start an architecture chat
        </p>
        <p className="text-xs leading-relaxed text-copy-muted">
          Ghost AI can sketch a system design, suggest services and data stores,
          and help you refine the canvas.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelectPrompt(prompt)}
            className="rounded-full border border-surface-border bg-subtle px-3 py-1.5 text-left text-xs text-copy-secondary transition-colors hover:border-border-subtle hover:bg-elevated hover:text-copy-primary"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

interface ArchitectPanelProps {
  draft: string;
  messages: ChatMessage[];
  onDraftChange: (value: string) => void;
  onSubmitMessage: (content: string) => void;
}

function ArchitectPanel({
  draft,
  messages,
  onDraftChange,
  onSubmitMessage,
}: ArchitectPanelProps) {
  const composerId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isEmpty = messages.length === 0;
  const canSubmit = draft.trim().length > 0;

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      resizeComposer(textarea);
    }
  }, [draft]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmitMessage(draft);
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      onSubmitMessage(draft);
    }
  }

  function handleSelectPrompt(prompt: string) {
    onDraftChange(prompt);
    textareaRef.current?.focus();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScrollArea className="min-h-0 flex-1">
        {isEmpty ? (
          <EmptyChatState onSelectPrompt={handleSelectPrompt} />
        ) : (
          <div className="flex flex-col gap-3 p-3">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
          </div>
        )}
      </ScrollArea>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 flex-col gap-2 border-t border-surface-border p-3"
      >
        <label className="sr-only" htmlFor={composerId}>
          Message Ghost AI
        </label>
        <Textarea
          id={composerId}
          ref={textareaRef}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Describe the system you want to design"
          rows={1}
          className="min-h-10 max-h-32 resize-none overflow-y-auto rounded-xl border-surface-border bg-elevated text-copy-primary placeholder:text-copy-muted dark:bg-elevated"
        />
        <Button type="submit" className="w-full" disabled={!canSubmit}>
          <Send className="h-4 w-4" data-icon="inline-start" />
          Submit
        </Button>
      </form>
    </div>
  );
}

function SpecPanel() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <Button type="button" className="w-full">
        Generate Spec
      </Button>

      <div className="rounded-2xl border border-surface-border bg-elevated p-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-subtle text-ai-text">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-copy-primary">
              Demo specification
            </p>
            <p className="mt-1 text-xs leading-relaxed text-copy-muted">
              Overview, services, data stores, and deployment notes for the
              current canvas will appear here.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-3 w-full"
          disabled
        >
          <Download className="h-4 w-4" data-icon="inline-start" />
          Download
        </Button>
      </div>
    </div>
  );
}

export function AiSidebar({ isOpen, onClose, className }: AiSidebarProps) {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  function handleSubmitMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
      },
    ]);
    setDraft("");
  }

  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-30 bg-base/70 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-hidden={!isOpen}
        aria-label="AI Workspace"
        className={cn(
          "fixed top-12 right-0 bottom-0 z-40 flex w-80 flex-col border-l border-surface-border bg-surface/95 backdrop-blur-sm transition-transform duration-200 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none",
          className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-surface-border px-3 py-3">
          <div className="flex min-w-0 items-start gap-2">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-subtle text-ai-text">
              <Bot className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-medium text-copy-primary">
                AI Workspace
              </h2>
              <p className="text-xs text-copy-muted">
                Collaborate with Ghost AI
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close AI sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Tabs
          defaultValue="architect"
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="shrink-0 px-3 pt-3">
            <TabsList className="h-9 w-full rounded-full bg-subtle p-1">
              <TabsTrigger
                value="architect"
                className="rounded-full text-copy-muted data-active:bg-elevated data-active:text-copy-primary data-active:shadow-sm"
              >
                AI Architect
              </TabsTrigger>
              <TabsTrigger
                value="spec"
                className="rounded-full text-copy-muted data-active:bg-elevated data-active:text-copy-primary data-active:shadow-sm"
              >
                Spec
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="architect"
            className="m-0 flex min-h-0 flex-1 flex-col"
          >
            <ArchitectPanel
              draft={draft}
              messages={messages}
              onDraftChange={setDraft}
              onSubmitMessage={handleSubmitMessage}
            />
          </TabsContent>
          <TabsContent value="spec" className="m-0 flex min-h-0 flex-1 flex-col">
            <SpecPanel />
          </TabsContent>
        </Tabs>
      </aside>
    </>
  );
}
