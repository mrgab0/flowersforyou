"use server";

import dbConnect from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { DeliveryOptionModel } from "@/lib/models/DeliveryOption";
import { EmailMessage } from "@/lib/models/EmailMessage";
import { sendEmail, getCorporateEmailConfig } from "@/lib/email";
import {
  DEFAULT_DELIVERY_OPTIONS,
  calculateDeliveryFee,
  calculateOrderTotals,
  getCartItemUnitPrice,
} from "@/lib/deliveryOptions";
import { revalidatePath } from "next/cache";

async function resolveDeliveryFee(orderData: any): Promise<{
  deliveryMethod: string;
  deliveryFee: number;
  distanceMiles: number;
}> {
  const distanceMilesRaw = Number(orderData?.distanceMiles);
  const distanceMiles =
    Number.isFinite(distanceMilesRaw) && distanceMilesRaw > 0
      ? Math.round(distanceMilesRaw * 10) / 10
      : 0;

  let matched: any = null;
  try {
    if (orderData?.deliveryOptionId) {
      matched = await DeliveryOptionModel.findById(orderData.deliveryOptionId).lean();
    }
    if (!matched && orderData?.deliveryId) {
      matched = await DeliveryOptionModel.findOne({ slugId: orderData.deliveryId }).lean();
    }
    if (!matched && orderData?.deliveryMethod) {
      matched = await DeliveryOptionModel.findOne({ title: orderData.deliveryMethod }).lean();
    }
  } catch {
    // Fallback a defaults si deliveryOptionId no es ObjectId
  }

  if (!matched) {
    matched =
      DEFAULT_DELIVERY_OPTIONS.find((opt) => opt.id === orderData?.deliveryId) ||
      DEFAULT_DELIVERY_OPTIONS.find((opt) => opt.title === orderData?.deliveryMethod);
  }

  if (matched) {
    const fee = calculateDeliveryFee(
      {
        id: matched.slugId || matched.id || "",
        title: matched.title,
        extraPrice: Number(matched.extraPrice) || 0,
        pricePerMile: Number(matched.pricePerMile) || 0,
      },
      distanceMiles
    );
    return {
      deliveryMethod: matched.title,
      deliveryFee: fee,
      distanceMiles,
    };
  }

  const fallbackFee = Number(orderData?.deliveryFee);
  return {
    deliveryMethod: String(orderData?.deliveryMethod || "Envío Estándar"),
    deliveryFee: Number.isFinite(fallbackFee) && fallbackFee >= 0 ? fallbackFee : 0,
    distanceMiles,
  };
}

async function sendOrderConfirmationEmails(savedOrder: any, itemsSubtotal: number) {
  try {
    const emailCfg = await getCorporateEmailConfig();
    const customerEmail = String(savedOrder.customerEmail || "").trim();
    const rawRecipients = [
      ...(customerEmail.includes("@") ? [customerEmail] : []),
      ...(Array.isArray(emailCfg.adminEmails) ? emailCfg.adminEmails : []),
    ];
    const recipients = Array.from(
      new Set(rawRecipients.map((e) => e.trim()).filter((e) => e.includes("@")))
    );

    if (recipients.length === 0) return;

    const orderTotal = Number(savedOrder.total || 0);
    const deliveryFee = Number(savedOrder.deliveryFee || 0);
    const taxAmount = Number(savedOrder.taxAmount || 0);

    const itemsRowsHtml = (savedOrder.items || [])
      .map((item: any) => {
        const lineTotal = getCartItemUnitPrice(item) * (Number(item.quantity) || 1);
        const addonsHtml =
          Array.isArray(item.addons) && item.addons.length > 0
            ? `<div style="font-size:12px;color:#666;margin-top:4px;padding-left:8px;">${item.addons
                .map(
                  (a: any) =>
                    `+ ${a.name || a.value || "Adicional"}${
                      a.price ? ` (+$${Number(a.price).toFixed(2)})` : ""
                    }${a.customText ? ` — <em>"${a.customText}"</em>` : ""}`
                )
                .join("<br/>")}</div>`
            : "";
        return `
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;">
              <strong>${item.quantity || 1}x ${item.name}</strong>
              ${addonsHtml}
            </td>
            <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:bold;">
              $${lineTotal.toFixed(2)}
            </td>
          </tr>
        `;
      })
      .join("");

    const emailContent = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#ffffff;">
        <div style="background-color:#D81B60;padding:20px 24px;color:#ffffff;">
          <h1 style="margin:0;font-size:22px;">Flowers For You LLC</h1>
          <p style="margin:4px 0 0 0;font-size:12px;opacity:0.9;">Confirmación de Pedido #${savedOrder.orderId}</p>
        </div>
        <div style="padding:24px;">
          <p style="margin-top:0;">¡Hola <strong>${savedOrder.customerName}</strong>! Gracias por tu compra.</p>
          <div style="background:#f9fafb;padding:14px;border-radius:8px;margin-bottom:18px;font-size:13px;">
            <p style="margin:4px 0;"><strong>Pedido:</strong> ${savedOrder.orderId}</p>
            <p style="margin:4px 0;"><strong>Correo:</strong> ${customerEmail || "No especificado"}</p>
            <p style="margin:4px 0;"><strong>Teléfono:</strong> ${savedOrder.customerPhone}</p>
            <p style="margin:4px 0;"><strong>Entrega:</strong> ${savedOrder.deliveryMethod || "Envío Estándar"}</p>
            <p style="margin:4px 0;"><strong>Dirección:</strong> ${savedOrder.address}</p>
            ${savedOrder.cardMessage ? `<p style="margin:6px 0 0 0;"><strong>Tarjeta:</strong> "${savedOrder.cardMessage}"</p>` : ""}
          </div>

          <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
            ${itemsRowsHtml}
          </table>

          <div style="background:#fdf2f7;padding:14px;border-radius:8px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
              <span>Subtotal (Arreglos &amp; Adicionales):</span>
              <strong>$${itemsSubtotal.toFixed(2)} USD</strong>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;color:#6b21a8;">
              <span>Impuestos (Sales Tax 8.25%):</span>
              <strong>+$${taxAmount.toFixed(2)} USD</strong>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span>Delivery / Entrega:</span>
              <strong>${deliveryFee > 0 ? `+$${deliveryFee.toFixed(2)} USD` : "Gratis"}</strong>
            </div>
            <div style="border-top:1px solid #f3c6d8;padding-top:8px;display:flex;justify-content:space-between;font-size:16px;">
              <strong>Total Final:</strong>
              <strong style="color:#D81B60;">$${orderTotal.toFixed(2)} USD</strong>
            </div>
          </div>

          <p style="margin-top:16px;font-size:12px;color:#666;">
            <strong>Método de pago:</strong> ${savedOrder.paymentMethod} • <strong>Ref:</strong> ${savedOrder.paymentRef}
          </p>
        </div>
      </div>
    `;

    const subject = `🌸 Confirmación de Pedido: ${savedOrder.orderId}`;
    const emailRes = await sendEmail({
      to: recipients,
      subject,
      html: emailContent,
      replyTo: emailCfg.replyTo,
    });

    await EmailMessage.create({
      direction: "outbound",
      type: "order_receipt",
      from: emailRes.sender || emailCfg.senderFormatted,
      to: recipients,
      replyTo: emailCfg.replyTo,
      subject,
      bodyHtml: emailContent,
      status: emailRes.success ? "sent" : "failed",
      isRead: true,
      customerName: savedOrder.customerName || "",
      customerPhone: savedOrder.customerPhone || "",
      customerEmail,
      orderId: savedOrder.orderId,
    });
  } catch (err) {
    console.error("[Order Email Error]", err);
  }
}

export async function createOrder(orderData: any, existingOrderId?: string) {
  try {
    await dbConnect();

    const items = Array.isArray(orderData?.items) ? orderData.items : [];
    if (items.length === 0) {
      return { success: false, error: "Tu carrito está vacío." };
    }

    const { deliveryMethod, deliveryFee, distanceMiles } = await resolveDeliveryFee(orderData);
    const { subtotal, taxAmount, total } = calculateOrderTotals(items, deliveryFee);

    let savedOrder: any;

    if (existingOrderId) {
      const originalOrder = await Order.findOne({ orderId: existingOrderId });

      if (originalOrder && originalOrder.createdAt) {
        const diffMs = Date.now() - new Date(originalOrder.createdAt).getTime();
        const hoursElapsed = diffMs / (1000 * 60 * 60);
        const statusLower = (originalOrder.status || "").toLowerCase();
        const isNotDispatched =
          !statusLower.includes("camino") &&
          !statusLower.includes("entregado") &&
          !statusLower.includes("retirado");

        if (hoursElapsed <= 2 && isNotDispatched) {
          const parts = existingOrderId.split("-");
          const baseId = `${parts[0]}-${parts[1]}`;
          const currentVersion = parseInt(parts[2], 10) || 1;
          const newOrderId = `${baseId}-${currentVersion + 1}`;

          savedOrder = await Order.create({
            ...orderData,
            orderId: newOrderId,
            deliveryMethod,
            deliveryFee,
            distanceMiles,
            taxAmount,
            items,
            total,
            status: "En diseño",
            createdAt: new Date(),
          });
        }
      }
    }

    if (!savedOrder) {
      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      savedOrder = await Order.create({
        ...orderData,
        orderId: `FFY-${randomSuffix}-1`,
        deliveryMethod,
        deliveryFee,
        distanceMiles,
        taxAmount,
        items,
        total,
        status: orderData.status || "En diseño",
        createdAt: new Date(),
      });
    }

    await sendOrderConfirmationEmails(savedOrder, subtotal);
    revalidatePath("/admin/ordenes");

    return { success: true, orderId: savedOrder.orderId };
  } catch (error: any) {
    console.error("Error al crear pedido:", error);
    return {
      success: false,
      error: error?.message || "No se pudo procesar el pedido.",
    };
  }
}

export async function getOrderById(orderIdOrPhone: string) {
  try {
    await dbConnect();
    const query = orderIdOrPhone.trim();

    const order = await Order.findOne({
      $or: [
        { orderId: query },
        { customerPhone: { $regex: query, $options: "i" } },
        { customerName: { $regex: query, $options: "i" } }
      ]
    }).lean();

    if (!order) {
      return { success: false, error: "Pedido no encontrado." };
    }

    return { success: true, data: JSON.parse(JSON.stringify(order)) };
  } catch (error) {
    console.error("Error al buscar pedido:", error);
    return { success: false, error: "Error al buscar el pedido." };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  try {
    await dbConnect();
    const updated = await Order.findOneAndUpdate(
      { orderId },
      { status },
      { new: true }
    );
    if (!updated) {
      return { success: false, error: "Pedido no encontrado." };
    }
    revalidatePath("/admin/ordenes");
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error) {
    console.error("Error actualizando estado del pedido:", error);
    return { success: false, error: "Error al actualizar el estado del pedido." };
  }
}

export async function updateOrderAction(orderId: string, updateData: any) {
  try {
    await dbConnect();
    const updated = await Order.findOneAndUpdate(
      { orderId },
      { $set: updateData },
      { new: true }
    );
    if (!updated) {
      return { success: false, error: "Pedido no encontrado para actualizar." };
    }
    revalidatePath("/admin/ordenes");
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error) {
    console.error("Error actualizando orden:", error);
    return { success: false, error: "Error al actualizar la orden." };
  }
}

export async function getAllOrdersAction() {
  try {
    await dbConnect();
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(100).lean();
    return { success: true, data: JSON.parse(JSON.stringify(orders)) };
  } catch (error) {
    console.error("Error obteniendo lista de órdenes:", error);
    return { success: false, error: "No se pudieron obtener las órdenes." };
  }
}
