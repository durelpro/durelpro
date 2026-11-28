import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { canAccessOrder } from "@/lib/security/order-access";
import { formatPrice } from "@/lib/currency";
import { getOrderByNumber } from "@/services/orders";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Facture introuvable." }, { status: 404 });
  }

  const authCtx = await requireAuth();
  const allowed = await canAccessOrder({
    order,
    authCtx,
    mode: "read",
  });
  if (!allowed) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  const latestPayment = order.payments[0];
  const isSandbox = latestPayment?.mode === "SANDBOX";

  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e5e5e5;">
          <strong>${escapeHtml(item.productName)}</strong><br/>
          <span style="color:#666;font-size:12px;">${escapeHtml(item.colorName)} · Taille ${escapeHtml(item.size)} · SKU ${escapeHtml(item.sku)}</span>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e5e5e5;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e5e5;text-align:right;">${escapeHtml(formatPrice(item.unitPriceXaf, "XAF", "fr"))}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e5e5;text-align:right;font-weight:600;">${escapeHtml(formatPrice(item.totalXaf, "XAF", "fr"))}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Facture ${escapeHtml(order.orderNumber)} — ZAPATA Shop</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:32px auto;padding:24px;color:#111;background:#fff;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #D4AF37;padding-bottom:16px;">
    <div>
      <h1 style="margin:0;letter-spacing:4px;font-family:Georgia,serif;">ZAPATA SHOP</h1>
      <p style="margin:4px 0 0;color:#666;font-size:12px;">Mode Premium Africaine · Cameroun</p>
    </div>
    <div style="text-align:right;font-size:13px;">
      <strong>FACTURE N° ${escapeHtml(order.orderNumber)}</strong><br/>
      Date : ${order.createdAt.toLocaleDateString("fr-FR")}<br/>
      Statut : ${escapeHtml(order.status)}
    </div>
  </div>

  ${
    isSandbox
      ? `<div style="margin:16px 0;padding:12px;border:1px solid #d97706;background:#fef3c7;color:#92400e;font-size:12px;">
          <strong>MODE TEST / SANDBOX :</strong> Paiement enregistré en environnement de test — document non fiscal, aucun débit réel effectué.
        </div>`
      : ""
  }

  <div style="margin:20px 0;font-size:13px;line-height:1.6;">
    <strong>Client :</strong> ${escapeHtml(order.customerName)}<br/>
    <strong>Téléphone :</strong> ${escapeHtml(order.customerPhone)}<br/>
    ${order.customerEmail ? `<strong>E-mail :</strong> ${escapeHtml(order.customerEmail)}<br/>` : ""}
    ${order.shippingSummary ? `<strong>Livraison :</strong> ${escapeHtml(order.shippingSummary)}<br/>` : ""}
    <strong>Paiement :</strong> ${escapeHtml(latestPayment?.provider ?? "N/A")} (${escapeHtml(latestPayment?.status ?? "PENDING")} · ${escapeHtml(latestPayment?.mode ?? "SANDBOX")})
  </div>

  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:16px;">
    <thead>
      <tr style="background:#09090B;color:#F6F2EA;">
        <th style="padding:10px;text-align:left;">Article</th>
        <th style="padding:10px;text-align:center;">Qté</th>
        <th style="padding:10px;text-align:right;">Prix unit.</th>
        <th style="padding:10px;text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div style="margin-top:20px;margin-left:auto;max-width:300px;font-size:14px;line-height:1.8;">
    <div style="display:flex;justify-content:space-between;"><span>Sous-total :</span><span>${escapeHtml(formatPrice(order.subtotalXaf, "XAF", "fr"))}</span></div>
    ${
      order.discountXaf > 0
        ? `<div style="display:flex;justify-content:space-between;color:#115E49;"><span>Remise :</span><span>-${escapeHtml(formatPrice(order.discountXaf, "XAF", "fr"))}</span></div>`
        : ""
    }
    <div style="display:flex;justify-content:space-between;"><span>Livraison :</span><span>${escapeHtml(formatPrice(order.shippingXaf, "XAF", "fr"))}</span></div>
    <div style="display:flex;justify-content:space-between;border-top:2px solid #111;padding-top:8px;margin-top:8px;font-weight:700;font-size:16px;">
      <span>TOTAL TTC :</span><span>${escapeHtml(formatPrice(order.totalXaf, "XAF", "fr"))}</span>
    </div>
  </div>
</body>
</html>`;

  const safeFileOrderNum = order.orderNumber.replace(/[^A-Z0-9-]/gi, "");
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="facture-${safeFileOrderNum}.html"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
