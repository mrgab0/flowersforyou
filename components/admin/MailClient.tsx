"use client";

import { useState } from "react";
import {
  Inbox,
  Send,
  FileText,
  Mail,
  AlertCircle,
  Trash2,
  Search,
  RefreshCw,
  PenSquare,
  X,
  Reply,
  Forward,
  RotateCcw,
  MailOpen,
  Settings2,
  Plus,
  Check,
} from "lucide-react";
import {
  deleteEmailPermanently,
  deleteMailAccount,
  listEmailMessages,
  moveEmailToTrash,
  restoreEmailFromTrash,
  saveEmailDraft,
  saveMailAccount,
  sendComposeEmail,
  toggleEmailRead,
  type EmailMessageDTO,
  type MailAccountDTO,
  type MailCounts,
  type MailFolder,
} from "@/lib/actions/email";

interface MailClientProps {
  initialAccounts: MailAccountDTO[];
  initialMessages: EmailMessageDTO[];
  initialCounts: MailCounts;
}

const FOLDERS: Array<{ id: MailFolder; label: string; icon: typeof Inbox }> = [
  { id: "inbox", label: "Recibidos", icon: Inbox },
  { id: "sent", label: "Enviados", icon: Send },
  { id: "drafts", label: "Borradores", icon: FileText },
  { id: "unread", label: "No leídos", icon: Mail },
  { id: "failed", label: "Fallidos", icon: AlertCircle },
  { id: "trash", label: "Papelera", icon: Trash2 },
];

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    if (sameDay) {
      return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
  } catch {
    return "";
  }
}

export function MailClient({
  initialAccounts,
  initialMessages,
  initialCounts,
}: MailClientProps) {
  const [accounts, setAccounts] = useState<MailAccountDTO[]>(initialAccounts);
  const [messages, setMessages] = useState<EmailMessageDTO[]>(initialMessages);
  const [counts, setCounts] = useState<MailCounts>(initialCounts);
  const [folder, setFolder] = useState<MailFolder>("sent");
  const [selectedAccount, setSelectedAccount] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [selectedMessage, setSelectedMessage] = useState<EmailMessageDTO | null>(
    initialMessages[0] || null
  );
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Compose modal state
  const [composeOpen, setComposeOpen] = useState(false);
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [fromEmail, setFromEmail] = useState<string>(
    initialAccounts.find((a) => a.email === "ceo@flowerforyoullc.com")?.email ||
      initialAccounts[0]?.email ||
      "ceo@flowerforyoullc.com"
  );
  const [toEmail, setToEmail] = useState("");
  const [ccEmail, setCcEmail] = useState("");
  const [bccEmail, setBccEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyText, setBodyText] = useState("");

  // Accounts modal state
  const [accountsModalOpen, setAccountsModalOpen] = useState(false);
  const [accEmail, setAccEmail] = useState("");
  const [accName, setAccName] = useState("");
  const [accRole, setAccRole] = useState("");
  const [accColor, setAccColor] = useState("#D81B60");
  const [accSignature, setAccSignature] = useState("");

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  async function refresh(
    nextFolder: MailFolder = folder,
    nextAccount: string = selectedAccount,
    nextSearch: string = search
  ) {
    setIsPending(true);
    try {
      const data = await listEmailMessages({
        folder: nextFolder,
        accountEmail: nextAccount,
        search: nextSearch,
      });
      setMessages(data.messages);
      setCounts(data.counts);
      if (selectedMessage) {
        const stillThere = data.messages.find((m) => m._id === selectedMessage._id);
        setSelectedMessage(stillThere || data.messages[0] || null);
      } else {
        setSelectedMessage(data.messages[0] || null);
      }
    } finally {
      setIsPending(false);
    }
  }

  function openNewCompose(prefill?: {
    from?: string;
    to?: string;
    subject?: string;
    body?: string;
    draftId?: string;
  }) {
    setDraftId(prefill?.draftId);
    setFromEmail(
      prefill?.from ||
        (selectedAccount !== "all" ? selectedAccount : undefined) ||
        accounts.find((a) => a.isDefault)?.email ||
        accounts[0]?.email ||
        "ceo@flowerforyoullc.com"
    );
    setToEmail(prefill?.to || "");
    setCcEmail("");
    setBccEmail("");
    setShowCcBcc(false);
    setSubject(prefill?.subject || "");
    setBodyText(prefill?.body || "");
    setComposeOpen(true);
  }

  function handleSelectMessage(msg: EmailMessageDTO) {
    setSelectedMessage(msg);
    if (msg.status === "draft") {
      openNewCompose({
        from: msg.replyTo || fromEmail,
        to: msg.to.join(", "),
        subject: msg.subject === "(Sin asunto)" ? "" : msg.subject,
        body: msg.bodyText,
        draftId: msg._id,
      });
      return;
    }
    if (!msg.isRead) {
      void (async () => {
        setIsPending(true);
        try {
          await toggleEmailRead(msg._id, true);
          await refresh(folder, selectedAccount, search);
        } finally {
          setIsPending(false);
        }
      })();
    }
  }

  function handleReply(msg: EmailMessageDTO) {
    const replyTarget = msg.direction === "inbound" ? msg.from : msg.to[0] || "";
    const emailMatch = /<([^>]+)>/.exec(replyTarget);
    const cleanTo = emailMatch ? emailMatch[1] : replyTarget;
    const matchAcc = accounts.find((a) =>
      msg.to.some((recipient) => recipient.toLowerCase().includes(a.email))
    );
    openNewCompose({
      from: matchAcc?.email || msg.replyTo || fromEmail,
      to: cleanTo,
      subject: msg.subject.startsWith("Re:") ? msg.subject : `Re: ${msg.subject}`,
      body: `\n\n--- Mensaje anterior ---\nDe: ${msg.from}\nFecha: ${new Date(msg.createdAt).toLocaleString("es-ES")}\n\n${msg.bodyText || ""}`,
    });
  }

  function handleForward(msg: EmailMessageDTO) {
    openNewCompose({
      from: selectedAccount !== "all" ? selectedAccount : fromEmail,
      to: "",
      subject: msg.subject.startsWith("Fwd:") ? msg.subject : `Fwd: ${msg.subject}`,
      body: `\n\n--- Mensaje reenviado ---\nDe: ${msg.from}\nPara: ${msg.to.join(", ")}\nAsunto: ${msg.subject}\n\n${msg.bodyText || ""}`,
    });
  }

  async function handleSend() {
    setIsPending(true);
    try {
      const res = await sendComposeEmail({
        fromAccountEmail: fromEmail,
        to: toEmail,
        cc: ccEmail || undefined,
        bcc: bccEmail || undefined,
        subject,
        bodyText,
        draftId,
      });
      if (res.success) {
        showToast("ok", `Correo enviado desde ${fromEmail}`);
        setComposeOpen(false);
        setFolder("sent");
        await refresh("sent", selectedAccount, search);
      } else {
        showToast("err", res.error || "No se pudo enviar el correo.");
      }
    } finally {
      setIsPending(false);
    }
  }

  async function handleSaveDraft() {
    setIsPending(true);
    try {
      const res = await saveEmailDraft({
        fromAccountEmail: fromEmail,
        to: toEmail,
        subject,
        bodyText,
        draftId,
      });
      if (res.success) {
        setDraftId(res.draftId);
        showToast("ok", "Borrador guardado.");
        await refresh(folder, selectedAccount, search);
      } else {
        showToast("err", res.error || "Error al guardar borrador.");
      }
    } finally {
      setIsPending(false);
    }
  }

  async function handleAddAccount(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);
    try {
      const res = await saveMailAccount({
        email: accEmail,
        name: accName,
        role: accRole,
        color: accColor,
        signature: accSignature,
      });
      if (res.success && res.accounts) {
        setAccounts(res.accounts);
        setAccEmail("");
        setAccName("");
        setAccRole("");
        setAccSignature("");
        showToast("ok", "Cuenta guardada.");
      } else {
        showToast("err", res.error || "Error al guardar cuenta.");
      }
    } finally {
      setIsPending(false);
    }
  }

  async function handleDeleteAccount(id: string) {
    setIsPending(true);
    try {
      const res = await deleteMailAccount(id);
      if (res.success && res.accounts) {
        setAccounts(res.accounts);
        if (selectedAccount !== "all" && !res.accounts.some((a) => a.email === selectedAccount)) {
          setSelectedAccount("all");
          await refresh(folder, "all", search);
        }
        showToast("ok", "Cuenta eliminada.");
      } else {
        showToast("err", res.error || "No se pudo eliminar.");
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col min-h-[76vh]">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-sm font-semibold flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-600 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {toast.type === "ok" ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Gmail-style toolbar */}
      <div className="border-b border-stone-200 px-4 py-3 flex flex-wrap items-center gap-3 bg-stone-50/70">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") refresh(folder, selectedAccount, search);
            }}
            placeholder="Buscar en correos (asunto, cliente, pedido...)"
            className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D81B60]/30"
          />
        </div>

        <select
          value={selectedAccount}
          onChange={(e) => {
            const next = e.target.value;
            setSelectedAccount(next);
            refresh(folder, next, search);
          }}
          className="px-3 py-2 rounded-full bg-white border border-stone-200 text-xs font-bold text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#D81B60]/30"
          aria-label="Filtrar por cuenta"
        >
          <option value="all">Todas las cuentas</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.email}>
              {acc.email}
            </option>
          ))}
        </select>

        <button
          onClick={() => refresh(folder, selectedAccount, search)}
          disabled={isPending}
          className="p-2 rounded-full hover:bg-stone-200/70 text-stone-600 transition"
          title="Actualizar"
        >
          <RefreshCw size={16} className={isPending ? "animate-spin" : ""} />
        </button>

        <button
          onClick={() => setAccountsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 transition"
        >
          <Settings2 size={14} />
          <span>Cuentas</span>
        </button>
      </div>

      {/* Main 3-pane Gmail layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Sidebar */}
        <aside className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-stone-200 p-3 space-y-4 bg-stone-50/40">
          <button
            onClick={() => openNewCompose()}
            className="w-full flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#AD1457] text-white font-bold text-sm py-3 px-4 rounded-2xl shadow-sm transition"
          >
            <PenSquare size={16} />
            <span>Redactar</span>
          </button>

          <nav className="space-y-1">
            {FOLDERS.map((item) => {
              const Icon = item.icon;
              const active = folder === item.id;
              const count = counts[item.id];
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setFolder(item.id);
                    refresh(item.id, selectedAccount, search);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? "bg-pink-100 text-[#D81B60]"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={15} />
                    <span>{item.label}</span>
                  </span>
                  {count > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] ${
                        active ? "bg-[#D81B60] text-white" : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-stone-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-stone-400 px-2 mb-2">
              Cuentas
            </p>
            <div className="space-y-1">
              {accounts.map((acc) => {
                const active = selectedAccount === acc.email;
                return (
                  <button
                    key={acc.id}
                    onClick={() => {
                      const next = active ? "all" : acc.email;
                      setSelectedAccount(next);
                      refresh(folder, next, search);
                    }}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[11px] transition ${
                      active
                        ? "bg-stone-900 text-white font-bold"
                        : "text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: acc.color }}
                    />
                    <span className="truncate">{acc.email}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Message List */}
        <section className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-stone-200 overflow-y-auto max-h-[70vh] lg:max-h-[75vh]">
          {messages.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-400">
              No hay correos en esta carpeta.
            </div>
          ) : (
            messages.map((msg) => {
              const selected = selectedMessage?._id === msg._id;
              return (
                <button
                  key={msg._id}
                  onClick={() => handleSelectMessage(msg)}
                  className={`w-full text-left px-4 py-3 border-b border-stone-100 transition ${
                    selected
                      ? "bg-pink-50/80 border-l-4 border-l-[#D81B60]"
                      : msg.isRead
                        ? "bg-white hover:bg-stone-50"
                        : "bg-stone-50/90 hover:bg-stone-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs truncate ${
                        msg.isRead ? "font-medium text-stone-600" : "font-black text-stone-900"
                      }`}
                    >
                      {msg.direction === "inbound"
                        ? msg.from
                        : `Para: ${msg.to.join(", ") || "(sin destino)"}`}
                    </span>
                    <span className="text-[11px] text-stone-400 shrink-0">
                      {formatDate(msg.createdAt)}
                    </span>
                  </div>
                  <p
                    className={`text-sm truncate ${
                      msg.isRead ? "font-medium text-stone-700" : "font-bold text-stone-900"
                    }`}
                  >
                    {msg.subject}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        msg.status === "failed"
                          ? "bg-red-100 text-red-700"
                          : msg.status === "draft"
                            ? "bg-amber-100 text-amber-700"
                            : msg.status === "received"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="text-[11px] text-stone-400 truncate">
                      {msg.bodyText || msg.type}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </section>

        {/* Reading Pane */}
        <section className="lg:col-span-6 p-5 flex flex-col min-h-[420px]">
          {!selectedMessage ? (
            <div className="flex-1 flex flex-col items-center justify-center text-stone-400 text-sm gap-2">
              <Mail size={32} strokeWidth={1.5} />
              <p>Selecciona un correo para leerlo o pulsa Redactar.</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-stone-900 break-words">
                    {selectedMessage.subject}
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    <strong>De:</strong> {selectedMessage.from || "—"}
                  </p>
                  <p className="text-xs text-stone-500">
                    <strong>Para:</strong> {selectedMessage.to.join(", ") || "—"}
                  </p>
                  <p className="text-[11px] text-stone-400 mt-1">
                    {new Date(selectedMessage.createdAt).toLocaleString("es-ES")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleReply(selectedMessage)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
                  >
                    <Reply size={14} />
                    <span>Responder</span>
                  </button>
                  <button
                    onClick={() => handleForward(selectedMessage)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
                  >
                    <Forward size={14} />
                    <span>Reenviar</span>
                  </button>
                  <button
                    onClick={async () => {
                      setIsPending(true);
                      try {
                        await toggleEmailRead(selectedMessage._id, !selectedMessage.isRead);
                        await refresh(folder, selectedAccount, search);
                      } finally {
                        setIsPending(false);
                      }
                    }}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                    title={selectedMessage.isRead ? "Marcar como no leído" : "Marcar como leído"}
                  >
                    <MailOpen size={14} />
                  </button>
                  {selectedMessage.isDeleted ? (
                    <>
                      <button
                        onClick={async () => {
                          setIsPending(true);
                          try {
                            await restoreEmailFromTrash(selectedMessage._id);
                            showToast("ok", "Correo restaurado.");
                            await refresh(folder, selectedAccount, search);
                          } finally {
                            setIsPending(false);
                          }
                        }}
                        className="p-2 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                        title="Restaurar"
                      >
                        <RotateCcw size={14} />
                      </button>
                      <button
                        onClick={async () => {
                          setIsPending(true);
                          try {
                            await deleteEmailPermanently(selectedMessage._id);
                            showToast("ok", "Eliminado definitivamente.");
                            await refresh(folder, selectedAccount, search);
                          } finally {
                            setIsPending(false);
                          }
                        }}
                        className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700"
                        title="Eliminar definitivamente"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={async () => {
                        setIsPending(true);
                        try {
                          await moveEmailToTrash(selectedMessage._id);
                          showToast("ok", "Movido a la papelera.");
                          await refresh(folder, selectedAccount, search);
                        } finally {
                          setIsPending(false);
                        }
                      }}
                      className="p-2 rounded-lg bg-stone-100 hover:bg-red-100 text-stone-700 hover:text-red-700"
                      title="Mover a papelera"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 mt-4 rounded-2xl border border-stone-200 overflow-hidden bg-stone-50">
                {selectedMessage.bodyHtml ? (
                  <iframe
                    title="Vista previa del correo"
                    srcDoc={selectedMessage.bodyHtml}
                    sandbox=""
                    className="w-full h-[460px] bg-white border-0"
                  />
                ) : (
                  <pre className="p-5 text-sm text-stone-700 whitespace-pre-wrap font-sans">
                    {selectedMessage.bodyText || "(Sin contenido)"}
                  </pre>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Floating Gmail Compose Window */}
      {composeOpen && (
        <div className="fixed bottom-0 right-4 sm:right-6 z-50 w-[94vw] max-w-xl bg-white rounded-t-2xl border border-stone-300 shadow-2xl flex flex-col">
          <div className="bg-stone-900 text-white px-4 py-2.5 rounded-t-2xl flex items-center justify-between">
            <span className="text-sm font-bold">Mensaje nuevo</span>
            <button
              onClick={() => setComposeOpen(false)}
              className="p-1 hover:bg-white/10 rounded"
              aria-label="Cerrar"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 space-y-2.5 text-sm">
            <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
              <label className="text-xs font-bold text-stone-500 w-12">De</label>
              <select
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                className="flex-1 text-sm font-semibold text-stone-800 focus:outline-none bg-transparent"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.email}>
                    {acc.name} &lt;{acc.email}&gt;
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
              <label className="text-xs font-bold text-stone-500 w-12">Para</label>
              <input
                type="text"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                placeholder="cliente@correo.com"
                className="flex-1 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCcBcc((v) => !v)}
                className="text-xs font-bold text-stone-400 hover:text-stone-700"
              >
                Cc/Cco
              </button>
            </div>

            {showCcBcc && (
              <>
                <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
                  <label className="text-xs font-bold text-stone-500 w-12">Cc</label>
                  <input
                    type="text"
                    value={ccEmail}
                    onChange={(e) => setCcEmail(e.target.value)}
                    placeholder="copia@correo.com"
                    className="flex-1 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
                  <label className="text-xs font-bold text-stone-500 w-12">Cco</label>
                  <input
                    type="text"
                    value={bccEmail}
                    onChange={(e) => setBccEmail(e.target.value)}
                    placeholder="oculta@correo.com"
                    className="flex-1 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
              <label className="text-xs font-bold text-stone-500 w-12">Asunto</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Asunto del correo"
                className="flex-1 focus:outline-none"
              />
            </div>

            <textarea
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              rows={8}
              placeholder="Escribe tu mensaje aquí..."
              className="w-full resize-none focus:outline-none text-stone-700 leading-relaxed"
            />
          </div>

          <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between gap-2 bg-stone-50">
            <div className="flex items-center gap-2">
              <button
                onClick={handleSend}
                disabled={isPending}
                className="bg-[#D81B60] hover:bg-[#AD1457] text-white font-bold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 disabled:opacity-60"
              >
                <Send size={14} />
                <span>Enviar</span>
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={isPending}
                className="bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs px-4 py-2.5 rounded-full"
              >
                Guardar borrador
              </button>
            </div>
            <button
              onClick={() => setComposeOpen(false)}
              className="p-2 text-stone-400 hover:text-red-600"
              title="Descartar"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Manage Corporate Accounts Modal */}
      {accountsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-stone-900">
                Cuentas de correo corporativo
              </h3>
              <button
                onClick={() => setAccountsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-stone-200 bg-stone-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: acc.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-stone-900 truncate">
                        {acc.email}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {acc.name} · {acc.role}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteAccount(acc.id)}
                    className="p-2 rounded-lg text-stone-400 hover:bg-red-100 hover:text-red-600"
                    title="Eliminar cuenta"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddAccount} className="space-y-3 border-t border-stone-200 pt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-500">
                Agregar o editar cuenta
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={accEmail}
                  onChange={(e) => setAccEmail(e.target.value)}
                  placeholder="ceo@flowerforyoullc.com"
                  className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
                <input
                  type="text"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="Flowers For You LLC — CEO"
                  className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
                <input
                  type="text"
                  value={accRole}
                  onChange={(e) => setAccRole(e.target.value)}
                  placeholder="Cargo (ej. Dirección General)"
                  className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-stone-500">Color:</label>
                  <input
                    type="color"
                    value={accColor}
                    onChange={(e) => setAccColor(e.target.value)}
                    className="h-9 w-12 rounded border border-stone-200"
                  />
                </div>
              </div>
              <textarea
                value={accSignature}
                onChange={(e) => setAccSignature(e.target.value)}
                rows={2}
                placeholder="Firma automática del correo..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
              <button
                type="submit"
                disabled={isPending}
                className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs px-5 py-2.5 rounded-full flex items-center gap-2"
              >
                <Plus size={14} />
                <span>Guardar cuenta</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
