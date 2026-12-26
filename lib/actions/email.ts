"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/db";
import { EmailMessage } from "@/lib/models/EmailMessage";
import { SiteConfig, type ICorporateAccount } from "@/lib/models/SiteConfig";
import { sendCorporateMail, wrapInFlowersEmailTemplate } from "@/lib/email";

export type MailFolder =
  | "inbox"
  | "sent"
  | "drafts"
  | "unread"
  | "failed"
  | "trash";

export interface MailAccountDTO {
  id: string;
  email: string;
  name: string;
  role: string;
  color: string;
  isDefault: boolean;
  signature: string;
}

export interface EmailMessageDTO {
  _id: string;
  direction: "inbound" | "outbound";
  type: string;
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
  status: "sent" | "received" | "failed" | "draft";
  isRead: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderId: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MailCounts {
  inbox: number;
  sent: number;
  drafts: number;
  unread: number;
  failed: number;
  trash: number;
}

const DEFAULT_CORPORATE_ACCOUNTS: MailAccountDTO[] = [
  {
    id: "ceo",
    email: "ceo@flowerforyoullc.com",
    name: "Flowers For You LLC — CEO",
    role: "Dirección General",
    color: "#111827",
    isDefault: false,
    signature: "Dirección General · Flowers For You LLC · 6705 Fairway Dr., Houston, TX 77087",
  },
  {
    id: "sales",
    email: "sales@flowerforyoullc.com",
    name: "Flowers For You LLC — Ventas",
    role: "Ventas y Pedidos",
    color: "#D81B60",
    isDefault: true,
    signature: "Equipo de Ventas · Flowers For You LLC · WhatsApp: +1 (657) 698-8586",
  },
  {
    id: "orders",
    email: "orders@flowerforyoullc.com",
    name: "Flowers For You LLC — Órdenes",
    role: "Logística y Entregas",
    color: "#7C3AED",
    isDefault: false,
    signature: "Departamento de Órdenes · Flowers For You LLC · Houston, TX",
  },
  {
    id: "contact",
    email: "contact@flowerforyoullc.com",
    name: "Flowers For You LLC — Atención",
    role: "Atención al Cliente",
    color: "#0F766E",
    isDefault: false,
    signature: "Atención al Cliente · Flowers For You LLC · https://www.flowerforyoullc.com",
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseEmailList(raw: string | string[] | undefined): string[] {
  if (!raw) return [];
  const items = Array.isArray(raw) ? raw : raw.split(/[,;\s]+/);
  return Array.from(
    new Set(
      items
        .map((e) => String(e || "").trim().toLowerCase())
        .filter((e) => e.includes("@"))
    )
  );
}

function normalizeAccount(acc: Partial<ICorporateAccount>, index: number): MailAccountDTO {
  return {
    id: String(acc.id || `acc-${index}-${Date.now()}`),
    email: String(acc.email || "").trim().toLowerCase(),
    name: String(acc.name || "Flowers For You LLC").trim(),
    role: String(acc.role || "Corporativo").trim(),
    color: String(acc.color || "#D81B60").trim(),
    isDefault: Boolean(acc.isDefault),
    signature: String(acc.signature || "Flowers For You LLC · Houston, TX").trim(),
  };
}

function toMessageDTO(doc: Record<string, unknown>): EmailMessageDTO {
  return {
    _id: String(doc._id || ""),
    direction: doc.direction === "inbound" ? "inbound" : "outbound",
    type: String(doc.type || "manual"),
    from: String(doc.from || ""),
    to: Array.isArray(doc.to) ? doc.to.map((v) => String(v)) : [],
    replyTo: String(doc.replyTo || ""),
    subject: String(doc.subject || "(Sin asunto)"),
    bodyText: String(doc.bodyText || ""),
    bodyHtml: String(doc.bodyHtml || ""),
    status:
      doc.status === "received" ||
      doc.status === "failed" ||
      doc.status === "draft"
        ? doc.status
        : "sent",
    isRead: Boolean(doc.isRead),
    customerName: String(doc.customerName || ""),
    customerPhone: String(doc.customerPhone || ""),
    customerEmail: String(doc.customerEmail || ""),
    orderId: String(doc.orderId || ""),
    isDeleted: Boolean(doc.isDeleted),
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getMailAccounts(): Promise<MailAccountDTO[]> {
  try {
    await dbConnect();
    const config = (await SiteConfig.findOne({ key: "global" })
      .select("corporateAccounts")
      .lean()) as unknown as { corporateAccounts?: ICorporateAccount[] } | null;

    const stored = Array.isArray(config?.corporateAccounts)
      ? config.corporateAccounts
          .filter((a) => Boolean(a?.email && a.email.includes("@") && !a.email.endsWith("@flowersforyou.com")))
          .map((a, idx) => normalizeAccount(a, idx))
      : [];

    if (stored.length === 0) {
      return DEFAULT_CORPORATE_ACCOUNTS;
    }

    // Asegurar que ceo@flowerforyoullc.com esté disponible si aún no existe
    const hasCeo = stored.some((a) => a.email === "ceo@flowerforyoullc.com");
    if (!hasCeo) {
      return [DEFAULT_CORPORATE_ACCOUNTS[0], ...stored];
    }

    return stored;
  } catch (error) {
    console.error("getMailAccounts error:", error);
    return DEFAULT_CORPORATE_ACCOUNTS;
  }
}

export async function saveMailAccount(input: {
  id?: string;
  email: string;
  name: string;
  role?: string;
  color?: string;
  signature?: string;
  isDefault?: boolean;
}): Promise<{ success: boolean; accounts?: MailAccountDTO[]; error?: string }> {
  const email = String(input.email || "").trim().toLowerCase();
  const name = String(input.name || "").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Ingresa un correo corporativo válido." };
  }
  if (!name) {
    return { success: false, error: "El nombre del remitente es obligatorio." };
  }

  try {
    await dbConnect();
    const current = await getMailAccounts();
    const id = input.id?.trim() || email.split("@")[0].replace(/[^a-z0-9_-]/g, "") + "-" + Date.now().toString(36).slice(-4);

    const newAcc: MailAccountDTO = {
      id,
      email,
      name,
      role: String(input.role || "Corporativo").trim(),
      color: String(input.color || "#D81B60").trim(),
      isDefault: Boolean(input.isDefault),
      signature: String(input.signature || `${name} · Flowers For You LLC`).trim(),
    };

    const existsIdx = current.findIndex((a) => a.id === input.id || a.email === email);
    let updated: MailAccountDTO[];
    if (existsIdx >= 0) {
      updated = current.map((a, idx) => (idx === existsIdx ? { ...newAcc, id: a.id } : a));
    } else {
      updated = [...current, newAcc];
    }

    if (newAcc.isDefault) {
      const targetEmail = newAcc.email;
      updated = updated.map((a) => ({ ...a, isDefault: a.email === targetEmail }));
    }

    await SiteConfig.findOneAndUpdate(
      { key: "global" },
      { $set: { corporateAccounts: updated, updatedAt: new Date() } },
      { upsert: true, new: true }
    );

    revalidatePath("/admin/correos");
    return { success: true, accounts: updated };
  } catch (error) {
    console.error("saveMailAccount error:", error);
    return { success: false, error: "No se pudo guardar la cuenta." };
  }
}

export async function deleteMailAccount(
  id: string
): Promise<{ success: boolean; accounts?: MailAccountDTO[]; error?: string }> {
  try {
    await dbConnect();
    const current = await getMailAccounts();
    if (current.length <= 1) {
      return { success: false, error: "Debes mantener al menos una cuenta activa." };
    }
    const updated = current.filter((a) => a.id !== id);
    await SiteConfig.findOneAndUpdate(
      { key: "global" },
      { $set: { corporateAccounts: updated, updatedAt: new Date() } },
      { upsert: true, new: true }
    );
    revalidatePath("/admin/correos");
    return { success: true, accounts: updated };
  } catch (error) {
    console.error("deleteMailAccount error:", error);
    return { success: false, error: "No se pudo eliminar la cuenta." };
  }
}

export async function listEmailMessages(params: {
  folder?: MailFolder;
  accountEmail?: string;
  search?: string;
} = {}): Promise<{ messages: EmailMessageDTO[]; counts: MailCounts }> {
  const folder: MailFolder = params.folder || "inbox";
  const accountEmail = String(params.accountEmail || "").trim().toLowerCase();
  const search = String(params.search || "").trim();

  const emptyCounts: MailCounts = {
    inbox: 0,
    sent: 0,
    drafts: 0,
    unread: 0,
    failed: 0,
    trash: 0,
  };

  try {
    await dbConnect();

    const accountFilter: Record<string, unknown> =
      accountEmail && accountEmail !== "all"
        ? {
            $or: [
              { from: { $regex: escapeRegex(accountEmail), $options: "i" } },
              { to: { $regex: escapeRegex(accountEmail), $options: "i" } },
              { replyTo: { $regex: escapeRegex(accountEmail), $options: "i" } },
            ],
          }
        : {};

    const [inbox, sent, drafts, unread, failed, trash] = await Promise.all([
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: { $ne: true },
        direction: "inbound",
        status: { $ne: "draft" },
      }),
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: { $ne: true },
        direction: "outbound",
        status: "sent",
      }),
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: { $ne: true },
        status: "draft",
      }),
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: { $ne: true },
        isRead: false,
      }),
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: { $ne: true },
        status: "failed",
      }),
      EmailMessage.countDocuments({
        ...accountFilter,
        isDeleted: true,
      }),
    ]);

    const folderFilter: Record<string, unknown> = {};
    if (folder === "trash") {
      folderFilter.isDeleted = true;
    } else {
      folderFilter.isDeleted = { $ne: true };
      if (folder === "inbox") {
        folderFilter.direction = "inbound";
        folderFilter.status = { $ne: "draft" };
      } else if (folder === "sent") {
        folderFilter.direction = "outbound";
        folderFilter.status = "sent";
      } else if (folder === "drafts") {
        folderFilter.status = "draft";
      } else if (folder === "unread") {
        folderFilter.isRead = false;
      } else if (folder === "failed") {
        folderFilter.status = "failed";
      }
    }

    const andConditions: Record<string, unknown>[] = [folderFilter];
    if (Object.keys(accountFilter).length > 0) {
      andConditions.push(accountFilter);
    }
    if (search) {
      const rx = { $regex: escapeRegex(search), $options: "i" };
      andConditions.push({
        $or: [
          { subject: rx },
          { from: rx },
          { to: rx },
          { customerName: rx },
          { customerEmail: rx },
          { bodyText: rx },
          { orderId: rx },
        ],
      });
    }

    const queryFilter: Record<string, unknown> =
      andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

    const docs = (await EmailMessage.find(queryFilter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()) as unknown as Array<Record<string, unknown>>;

    return {
      messages: docs.map(toMessageDTO),
      counts: { inbox, sent, drafts, unread, failed, trash },
    };
  } catch (error) {
    console.error("listEmailMessages error:", error);
    return { messages: [], counts: emptyCounts };
  }
}

export async function sendComposeEmail(input: {
  fromAccountEmail: string;
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  bodyText: string;
  draftId?: string;
}): Promise<{ success: boolean; message?: EmailMessageDTO; error?: string }> {
  const toList = parseEmailList(input.to);
  const ccList = parseEmailList(input.cc);
  const bccList = parseEmailList(input.bcc);
  const subject = String(input.subject || "").trim();
  const bodyText = String(input.bodyText || "").trim();

  if (toList.length === 0) {
    return { success: false, error: "Agrega al menos un destinatario válido." };
  }
  if (!subject) {
    return { success: false, error: "El asunto es obligatorio." };
  }
  if (!bodyText) {
    return { success: false, error: "Escribe el mensaje antes de enviar." };
  }

  try {
    await dbConnect();
    const accounts = await getMailAccounts();
    const sender =
      accounts.find((a) => a.email === input.fromAccountEmail.trim().toLowerCase()) ||
      accounts.find((a) => a.isDefault) ||
      accounts[0];

    const fromFormatted = `"${sender.name}" <${sender.email}>`;
    const bodyHtmlContent = `
      <div style="font-size: 15px; color: #1F2937; line-height: 1.65; white-space: pre-wrap;">${escapeHtml(bodyText)}</div>
      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #E5E7EB; font-size: 12px; color: #6B7280;">
        <strong>${escapeHtml(sender.name)}</strong><br/>
        ${escapeHtml(sender.signature)}<br/>
        ${escapeHtml(sender.email)}
      </div>
    `;

    const html = wrapInFlowersEmailTemplate({
      title: subject,
      preheader: bodyText.slice(0, 120),
      bodyHtml: bodyHtmlContent,
    });

    const result = await sendCorporateMail({
      from: fromFormatted,
      replyTo: sender.email,
      to: toList,
      cc: ccList.length > 0 ? ccList : undefined,
      bcc: bccList.length > 0 ? bccList : undefined,
      subject,
      html,
      text: `${bodyText}\n\n--\n${sender.name}\n${sender.signature}\n${sender.email}`,
    });

    const status = result.success ? "sent" : "failed";

    let savedDoc: Record<string, unknown>;
    if (input.draftId && mongoose.isValidObjectId(input.draftId)) {
      savedDoc = (await EmailMessage.findByIdAndUpdate(
        input.draftId,
        {
          $set: {
            direction: "outbound",
            type: "manual",
            from: fromFormatted,
            to: toList,
            replyTo: sender.email,
            subject,
            bodyText,
            bodyHtml: html,
            status,
            isRead: true,
            isDeleted: false,
          },
        },
        { new: true }
      ).lean()) as unknown as Record<string, unknown>;
    } else {
      const created = await EmailMessage.create({
        direction: "outbound",
        type: "manual",
        from: fromFormatted,
        to: toList,
        replyTo: sender.email,
        subject,
        bodyText,
        bodyHtml: html,
        status,
        isRead: true,
        isDeleted: false,
      });
      savedDoc = created.toObject() as unknown as Record<string, unknown>;
    }

    revalidatePath("/admin/correos");
    if (!result.success) {
      return {
        success: false,
        message: toMessageDTO(savedDoc),
        error: result.error || "No se pudo enviar el correo vía Resend.",
      };
    }

    return { success: true, message: toMessageDTO(savedDoc) };
  } catch (error) {
    console.error("sendComposeEmail error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error inesperado al enviar el correo.",
    };
  }
}

export async function saveEmailDraft(input: {
  fromAccountEmail: string;
  to: string;
  subject: string;
  bodyText: string;
  draftId?: string;
}): Promise<{ success: boolean; draftId?: string; error?: string }> {
  try {
    await dbConnect();
    const accounts = await getMailAccounts();
    const sender =
      accounts.find((a) => a.email === input.fromAccountEmail.trim().toLowerCase()) ||
      accounts[0];
    const fromFormatted = `"${sender.name}" <${sender.email}>`;
    const toList = parseEmailList(input.to);
    const subject = String(input.subject || "").trim() || "(Sin asunto)";
    const bodyText = String(input.bodyText || "");
    const bodyHtml = `<div style="white-space: pre-wrap; font-family: sans-serif;">${escapeHtml(bodyText)}</div>`;

    if (input.draftId && mongoose.isValidObjectId(input.draftId)) {
      await EmailMessage.findByIdAndUpdate(input.draftId, {
        $set: {
          from: fromFormatted,
          to: toList,
          replyTo: sender.email,
          subject,
          bodyText,
          bodyHtml,
          status: "draft",
          isRead: true,
        },
      });
      revalidatePath("/admin/correos");
      return { success: true, draftId: input.draftId };
    }

    const created = await EmailMessage.create({
      direction: "outbound",
      type: "manual",
      from: fromFormatted,
      to: toList,
      replyTo: sender.email,
      subject,
      bodyText,
      bodyHtml,
      status: "draft",
      isRead: true,
      isDeleted: false,
    });
    revalidatePath("/admin/correos");
    return { success: true, draftId: created._id.toString() };
  } catch (error) {
    console.error("saveEmailDraft error:", error);
    return { success: false, error: "No se pudo guardar el borrador." };
  }
}

export async function toggleEmailRead(id: string, isRead: boolean) {
  if (!mongoose.isValidObjectId(id)) return { success: false };
  await dbConnect();
  await EmailMessage.findByIdAndUpdate(id, { $set: { isRead } });
  revalidatePath("/admin/correos");
  return { success: true };
}

export async function moveEmailToTrash(id: string) {
  if (!mongoose.isValidObjectId(id)) return { success: false };
  await dbConnect();
  await EmailMessage.findByIdAndUpdate(id, {
    $set: { isDeleted: true, deletedAt: new Date() },
  });
  revalidatePath("/admin/correos");
  return { success: true };
}

export async function restoreEmailFromTrash(id: string) {
  if (!mongoose.isValidObjectId(id)) return { success: false };
  await dbConnect();
  await EmailMessage.findByIdAndUpdate(id, {
    $set: { isDeleted: false, deletedAt: null },
  });
  revalidatePath("/admin/correos");
  return { success: true };
}

export async function deleteEmailPermanently(id: string) {
  if (!mongoose.isValidObjectId(id)) return { success: false };
  await dbConnect();
  await EmailMessage.findByIdAndDelete(id);
  revalidatePath("/admin/correos");
  return { success: true };
}
