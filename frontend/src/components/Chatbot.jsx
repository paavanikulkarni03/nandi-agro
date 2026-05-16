import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Leaf } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";

export default function Chatbot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "bot", text: "Hi! I'm KrishiBot — ask me anything about fertilizers, crops or soil." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const endRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const send = async () => {
        const text = input.trim();
        if (!text || loading) return;
        setMessages((m) => [...m, { role: "user", text }]);
        setInput("");
        setLoading(true);
        try {
            const { data } = await api.post("/chatbot", { session_id: sessionId, message: text });
            setSessionId(data.session_id);
            setMessages((m) => [...m, { role: "bot", text: data.reply }]);
        } catch (e) {
            const msg = formatApiErrorDetail(e.response?.data?.detail) || "Sorry, the assistant is unavailable.";
            setMessages((m) => [...m, { role: "bot", text: msg }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                data-testid="chatbot-toggle"
                onClick={() => setOpen(!open)}
                className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-green-700 hover:bg-green-800 text-white shadow-xl grid place-items-center transition-all hover:scale-105"
                aria-label="Open chatbot"
            >
                {open ? <X size={22} /> : <MessageCircle size={22} />}
            </button>

            {open && (
                <div data-testid="chatbot-window" className="fixed bottom-24 right-6 z-50 w-[92vw] max-w-sm h-[520px] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
                    <div className="bg-green-700 text-white px-5 py-4 flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-white/20 grid place-items-center">
                            <Leaf size={18} />
                        </div>
                        <div>
                            <div className="font-heading font-semibold">KrishiBot</div>
                            <div className="text-xs text-green-100">Powered by GPT-5.2</div>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                                        m.role === "user"
                                            ? "bg-green-700 text-white rounded-br-md"
                                            : "bg-white text-stone-800 border border-stone-200 rounded-bl-md"
                                    }`}
                                >
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-stone-200 px-4 py-2.5 rounded-2xl rounded-bl-md">
                                    <Loader2 size={16} className="animate-spin text-green-700" />
                                </div>
                            </div>
                        )}
                        <div ref={endRef} />
                    </div>
                    <form
                        onSubmit={(e) => { e.preventDefault(); send(); }}
                        className="p-3 border-t border-stone-200 flex gap-2 bg-white"
                    >
                        <input
                            data-testid="chatbot-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about urea, NPK..."
                            className="flex-1 px-4 py-2 rounded-full bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                        />
                        <button
                            type="submit"
                            data-testid="chatbot-send"
                            disabled={loading || !input.trim()}
                            className="p-2.5 rounded-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white transition-colors"
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}
