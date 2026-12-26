import { MailClient } from "@/components/admin/MailClient";
import { getMailAccounts, listEmailMessages } from "@/lib/actions/email";

export const dynamic = "force-dynamic";

export default async function AdminCorreosPage() {
  const [accounts, initial] = await Promise.all([
    getMailAccounts(),
    listEmailMessages({ folder: "sent", accountEmail: "all" }),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-stone-900 tracking-tight">
          Correo Corporativo
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          Envía, recibe y organiza correos desde cada cuenta de @flowerforyoullc.com (CEO, Ventas, Órdenes, Atención).
        </p>
      </div>

      <MailClient
        initialAccounts={accounts}
        initialMessages={initial.messages}
        initialCounts={initial.counts}
      />
    </div>
  );
}
