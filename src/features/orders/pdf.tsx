"use client";
import { Document, Page, Text, View, StyleSheet, pdf } from "@react-pdf/renderer";
import type { Order, Snapshot, Settings } from "@/lib/types";
import { money, lineTotal, dateTime } from "@/lib/domain";
import { paymentAmounts } from "./payment-amounts";
const styles = StyleSheet.create({
  page: { padding: 38, paddingBottom: 46, fontFamily: "Helvetica", fontSize: 10, color: "#142D4E" },
  title: { fontSize: 24, marginBottom: 8 },
  muted: { fontSize: 9, color: "#516174", marginBottom: 8 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#dde4e7",
    paddingVertical: 10,
  },
  name: { width: "45%" },
  col: { width: "18%" },
  total: { fontSize: 15, marginTop: 18, textAlign: "right" },
  footer: { position: "absolute", bottom: 24, left: 38, right: 38, fontSize: 8, color: "#516174" },
  watermark: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: "Helvetica-Bold",
    opacity: 0.16,
    transform: "rotate(-47deg)",
  },
  paidWatermark: { fontSize: 116, marginTop: -65, color: "#0f766e" },
  refundWatermark: { fontSize: 52, marginTop: -30, color: "#995221" },
});
export async function downloadInvoice(
  s: Snapshot,
  settings: Settings,
  order: Pick<Order, "status" | "payments" | "refunds" | "verifiedAt">,
) {
  const { received, refunded, refundable } = paymentAmounts(order);
  const paid = Boolean(order.verifiedAt) && received >= s.total &&
    ["paid", "ready", "sent", "completed"].includes(order.status);
  const watermark = refunded > 0
    ? refundable === 0 ? "REFUND PENUH" : "REFUND SEBAGIAN"
    : paid ? "LUNAS" : "";
  const balance = Math.max(0, s.total - received);
  const doc = (
    <Document title={"DEMO " + s.number}>
      <Page size="A4" style={styles.page}>
        {watermark && (
          <Text fixed style={[styles.watermark, refunded ? styles.refundWatermark : styles.paidWatermark]}>
            {watermark}
          </Text>
        )}
        <Text style={styles.muted}>DEMO — BUKAN TAGIHAN TRANSAKSI NYATA</Text>
        <Text style={styles.title}>{settings.name}</Text>
        <Text>{s.number}</Text>
        <Text style={styles.muted}>
          Terbit: {dateTime(s.issuedAt)} | Tenggat: {dateTime(s.expiresAt)}
        </Text>
        <Text>Kepada: {s.customer}</Text>
        <Text style={styles.muted}>{s.address || "Ambil di toko"}</Text>
        <View style={styles.row} fixed>
          <Text style={styles.name}>Uraian</Text>
          <Text style={styles.col}>Jumlah</Text>
          <Text style={styles.col}>Harga</Text>
          <Text style={styles.col}>Bersih</Text>
        </View>
        {s.lines.map((l, i) => (
          <View style={styles.row} key={i} wrap={false}>
            <View style={styles.name}>
              <Text>{l.name}</Text>
              <Text style={styles.muted}>
                Diskon: {l.discountType === "percent" ? l.discount + "%" : money(l.discount)}
              </Text>
            </View>
            <Text style={styles.col}>{l.quantity}</Text>
            <Text style={styles.col}>{money(l.price)}</Text>
            <Text style={styles.col}>{money(lineTotal(l))}</Text>
          </View>
        ))}
        <Text style={styles.total}>Ongkir: {money(s.shipping)}</Text>
        <Text style={styles.total}>Total: {money(s.total)}</Text>
        <Text style={styles.muted}>Dana diterima (saat PDF diunduh): {money(received)}</Text>
        {refunded > 0 ? (
          <>
            <Text style={styles.muted}>Refund tercatat: {money(refunded)}</Text>
            <Text style={styles.muted}>Dana setelah refund: {money(refundable)}</Text>
          </>
        ) : (
          <>
            <Text style={styles.total}>Sisa pembayaran: {money(balance)}</Text>
            {order.status === "reconcile" && (
              <Text style={styles.muted}>Pembayaran atau pemenuhan perlu dikonfirmasi admin.</Text>
            )}
            {!paid && balance > 0 && (
              <>
                <Text style={styles.muted}>{settings.payment}</Text>
                <Text style={styles.muted}>
                  Pembayaran penuh. Reservasi stok satu jam sejak penerbitan. Promo gratis ongkir
                  bergantung pada waktu dana diterima dan rute maksimal 4 km. Minimum reguler
                  Rp50.000 setelah diskon. Jadwal antar dikonfirmasi admin.
                </Text>
              </>
            )}
          </>
        )}
        <Text
          fixed
          style={styles.footer}
          render={({ pageNumber, totalPages }) =>
            `DEMO | ${s.number} | ${pageNumber}/${totalPages}`
          }
        />
      </Page>
    </Document>
  );
  const blob = await pdf(doc).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = s.number + "-DEMO.pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
