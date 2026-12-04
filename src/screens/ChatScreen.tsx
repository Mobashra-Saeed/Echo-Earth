import { useState, useRef, useEffect, type FormEvent } from "react";
import { useApp } from "../store";
import { chatWithPersona } from "../lib/api";
import PersonaPicker from "../components/PersonaPicker";
import AssumptionEditor from "../components/AssumptionEditor";
import ExportModal from "../components/ExportModal";
import { Send, Loader2, Download, User } from "lucide-react";
import { PERSONAS } from "../types";

export default function ChatScreen() {
  const { state, dispatch } = useApp();
  const [question, setQuestion] = useState("");
  const [showExport, setShowExport] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scenario = state.scenarios.find(
    (s) => s.id === state.selectedScenarioId
  );
  const messages = state.histories[state.activePersona] ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, state.streaming]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || state.streaming) return;

    setQuestion("");
    const userMsg = {
      id: crypto.randomUUID(),
      role: "user" as const,
      content: q,
      persona: state.activePersona,
    };
    dispatch({ type: "ADD_MESSAGE", persona: state.activePersona, message: userMsg });

    const assistantId = crypto.randomUUID();
    dispatch({
      type: "ADD_MESSAGE",
      persona: state.activePersona,
      message: {
        id: assistantId,
        role: "assistant",
        content: "",
        persona: state.activePersona,
        pending: true,
      },
    });
    dispatch({ type: "SET_STREAMING", streaming: true });

    try {
      const historyForApi = [...state.histories[state.activePersona], userMsg].map(
        (m) => ({ role: m.role, content: m.content })
      );

      await chatWithPersona({
        decision: state.decision,
        scenario: scenario!,
        persona: state.activePersona,
        question: q,
        history: historyForApi,
        onDelta: (delta) => {
          dispatch({
            type: "APPEND_TO_MESSAGE",
            persona: state.activePersona,
            messageId: assistantId,
            delta,
          });
        },
      });

      dispatch({
        type: "FINALIZE_MESSAGE",
        persona: state.activePersona,
        messageId: assistantId,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      dispatch({ type: "SET_ERROR", error: msg });
      dispatch({
        type: "FINALIZE_MESSAGE",
        persona: state.activePersona,
        messageId: assistantId,
      });
    }
  }

  if (!scenario) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-14">
        <p className="text-muted">No scenario selected.</p>
      </div>
    );
  }

  const activePersonaInfo = PERSONAS.find((p) => p.id === state.activePersona);

  return (
    <div className="min-h-screen flex flex-col pt-14">
      {/* Scenario banner */}
      <div className="bg-card/60 border-b border-border/60 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="section-label mb-0.5">Exploring</p>
            <p className="text-sm font-semibold text-foreground truncate">
              {scenario.title}
            </p>
          </div>
          <button
            onClick={() => setShowExport(true)}
            className="btn-secondary text-xs py-2 px-3 whitespace-nowrap"
            title="Export the conversation as PDF or text"
            aria-label="Export conversation report"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Persona picker */}
      <div className="border-b border-border/40 px-4 py-2.5 bg-background/50">
        <div className="max-w-4xl mx-auto">
          <PersonaPicker />
        </div>
      </div>

      {/* Error toast */}
      {state.error && (
        <div className="bg-destructive/10 border-b border-destructive/30 px-4 py-2.5 text-xs text-destructive animate-fade-in">
          {state.error}
          <button
            onClick={() => dispatch({ type: "CLEAR_ERROR" })}
            className="ml-2 underline underline-offset-2 hover:no-underline cursor-pointer font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Welcome message */}
          {messages.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-card border border-border/50 mb-3">
                {activePersonaInfo && <activePersonaInfo.icon size={22} className={activePersonaInfo.color} />}
              </div>
              <h3 className="text-base font-bold text-foreground">
                {activePersonaInfo?.label} Perspective
              </h3>
              <p className="text-sm text-muted mt-2 max-w-md mx-auto leading-relaxed">
                Ask how this decision would affect them. What would they
                support? What worries them?
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const personaIcon = isUser ? null : PERSONAS.find((p) => p.id === msg.persona);

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} animate-slide-up`}
              >
                {!isUser && (
                  <div className="w-9 h-9 rounded-full bg-card border border-border/50 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    {personaIcon && <personaIcon.icon size={16} className={personaIcon.color} />}
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? "bg-primary/15 text-foreground rounded-tr-md"
                      : "bg-card border border-border/40 text-foreground rounded-tl-md shadow-sm"
                  }`}
                >
                  {msg.pending && msg.content === "" ? (
                    <span className="flex items-center gap-2 text-muted">
                      <Loader2 size={14} className="animate-spin" />
                      Thinking...
                    </span>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  )}
                </div>

                {isUser && (
                  <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User size={15} className="text-primary" />
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Assumptions bar (collapsible) */}
      <div className="border-t border-border/40 px-4 py-2.5 bg-background/50">
        <div className="max-w-4xl mx-auto">
          <AssumptionEditor />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-border/40 px-4 py-3.5 bg-background/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={"Ask a question..."}
              disabled={state.streaming}
              className="input-field py-2.5"
              aria-label="Type your question for the persona"
            />
            <button
              type="submit"
              disabled={state.streaming || !question.trim()}
              className="btn-primary px-5 py-2.5"
              aria-label="Send message to persona"
              title={!question.trim() ? "Type a question first" : "Send your question"}
            >
              {state.streaming ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Export modal */}
      <ExportModal show={showExport} onClose={() => setShowExport(false)} />
    </div>
  );
}