import "server-only";
import path from "node:path";
import React from "react";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { getOrganizationFormProfile, type JobRecord } from "./operations";

Font.register({
  family: "GeistPdf",
  fonts: [
    {
      src: path.join(
        process.cwd(),
        "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf",
      ),
      fontWeight: 400,
    },
    {
      src: path.join(
        process.cwd(),
        "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf",
      ),
      fontWeight: 700,
    },
  ],
});
const styles = StyleSheet.create({
  page: {
    fontFamily: "GeistPdf",
    fontSize: 6.2,
    padding: 22,
    color: "#222",
  },
  header: {
    borderBottom: "1 solid #b08a51",
    paddingBottom: 6,
    marginBottom: 7,
  },
  title: { fontSize: 16, fontWeight: 700, textAlign: "center" },
  subtitle: { fontSize: 6.2, textAlign: "center", marginTop: 3 },
  grid: { display: "flex", flexDirection: "row", gap: 8 },
  column: { flex: 1 },
  row: {
    display: "flex",
    flexDirection: "row",
    borderBottom: "0.5 solid #bbb",
    paddingVertical: 2.2,
  },
  label: { width: 74, fontWeight: 700 },
  value: { flex: 1 },
  section: {
    fontSize: 8,
    fontWeight: 700,
    marginTop: 6,
    marginBottom: 3,
    paddingBottom: 2,
    color: "#52695c",
    borderBottom: "1 solid #b08a51",
  },
  tableHead: {
    display: "flex",
    flexDirection: "row",
    backgroundColor: "#eee",
    fontWeight: 700,
    padding: 2.5,
  },
  tableRow: {
    display: "flex",
    flexDirection: "row",
    borderBottom: "0.5 solid #ccc",
    padding: 2.2,
  },
  service: { flex: 1 },
  number: { width: 50, textAlign: "right" },
  serviceGrid: { display: "flex", flexDirection: "row", gap: 8 },
  serviceColumn: { flex: 1 },
  terms: {
    fontSize: 5.15,
    lineHeight: 1.25,
    display: "flex",
    flexDirection: "row",
    gap: 10,
  },
  termsColumn: { flex: 1 },
  signatures: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  signature: {
    width: "42%",
    textAlign: "center",
    borderTop: "1 solid #333",
    paddingTop: 4,
    minHeight: 35,
  },
  footer: {
    position: "absolute",
    bottom: 8,
    left: 22,
    right: 22,
    textAlign: "center",
    fontSize: 4.8,
    color: "#666",
  },
});
const money = (value: number) =>
  `${new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} TL`;
const clauses = [
  "Anlaşma yapıldığında sözleşme bedelinin kararlaştırılan kapora tutarı alınır; kalan ödeme tarafların belirlediği tarihte ödenir.",
  "Organizasyon müşteri tarafından iptal edilirse kaporanın iade koşulları bu sözleşmede yazılı şartlara göre değerlendirilir.",
  "Organizasyon tarihindeki değişiklikler salonun uygunluğu ve tarafların yazılı onayıyla geçerlilik kazanır.",
  "Düğün salonunda içki içmek ve bulundurmak yasaktır.",
  "Davetlilerin ve organizasyon sahiplerinin kişisel eşyalarının sorumluluğu kendilerine aittir.",
  "Deprem, yangın, salgın ve benzeri mücbir sebeplerde tarafların sorumlulukları yürürlükteki mevzuata göre değerlendirilir.",
  "Bu sözleşmedeki yazılı hükümler taraflarca okunarak kabul edilmiştir. Uyuşmazlıklarda Elazığ Mahkemeleri ve İcra Daireleri yetkilidir.",
];

function Contract({ job, version }: { job: JobRecord; version: number }) {
  const selectedServices = job.services.filter((item) => item.included);
  const midpoint = Math.ceil(selectedServices.length / 2);
  const serviceColumns = [
    selectedServices.slice(0, midpoint),
    selectedServices.slice(midpoint),
  ];
  const termMidpoint = Math.ceil(clauses.length / 2);
  const deposit = job.payments.find((payment) => payment.kind === "Kapora");
  return (
    <Document title={`${job.jobNumber} Sözleşme`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>ÇIRAĞAN DÜĞÜN EVİ SÖZLEŞMESİ</Text>
          <Text style={styles.subtitle}>
            Sözleşme No: {job.jobNumber}-V{version} · Oluşturma:{" "}
            {new Date().toLocaleDateString("tr-TR")}
          </Text>
        </View>
        <View style={styles.grid}>
          <View style={styles.column}>
            <Row label="Organizasyon" value={job.eventType} />
            <Row
              label="Tarih / Saat"
              value={`${new Date(`${job.eventDate}T12:00:00`).toLocaleDateString("tr-TR")} · ${job.startTime}-${job.endTime}`}
            />
            <Row
              label={getOrganizationFormProfile(job.eventType).contractLabel}
              value={job.coupleNames || "-"}
            />
            <Row label="Davetli" value={String(job.guests)} />
            <Row label="Yöre" value={job.region || "-"} />
          </View>
          <View style={styles.column}>
            <Row label="Müşteri" value={job.customerName} />
            <Row label="Telefon" value={job.phone} />
            <Row label="Adres" value={job.address || "-"} />
            <Row label="Menü" value={job.menuName || "Özel seçim"} />
            <Row label="Aşım ücreti" value={money(job.overagePerPerson)} />
          </View>
        </View>
        <Text style={styles.section}>MENÜ VE HİZMETLER</Text>
        <View style={styles.serviceGrid}>
          {serviceColumns.map((column, columnIndex) => (
            <View style={styles.serviceColumn} key={columnIndex}>
              <View style={styles.tableHead}>
                <Text style={styles.service}>Seçilen Hizmet</Text>
                <Text style={styles.number}>Adet</Text>
              </View>
              {column.map((service, index) => (
                <View style={styles.tableRow} key={`${service.name}-${index}`}>
                  <Text style={styles.service}>[X] {service.name}</Text>
                  <Text style={styles.number}>{service.quantity}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
        <Text style={styles.section}>ÖDEME ÖZETİ</Text>
        <View style={styles.grid}>
          <View style={styles.column}>
            <Row label="Toplam Tutar" value={money(job.totalAmount)} />
            <Row label="Tahsil Edilen" value={money(job.paidAmount)} />
            <Row label="Kalan" value={money(job.balance)} />
          </View>
          <View style={styles.column}>
            <Row
              label="Kapora"
              value={
                deposit
                  ? `${money(deposit.amount)} · ${new Date(deposit.paidAt).toLocaleDateString("tr-TR")}`
                  : "Alınmadı"
              }
            />
            <Row label="Ödeme Yöntemi" value={deposit?.method || "-"} />
            <Row label="Açıklama" value={job.notes || "-"} />
          </View>
        </View>
        <Text style={styles.section}>SALON SÖZLEŞME ŞARTLARI</Text>
        <View style={styles.terms}>
          <View style={styles.termsColumn}>
            {clauses.slice(0, termMidpoint).map((clause, index) => (
              <Text key={clause}>
                {index + 1}. {clause}
              </Text>
            ))}
          </View>
          <View style={styles.termsColumn}>
            {clauses.slice(termMidpoint).map((clause, index) => (
              <Text key={clause}>
                {index + termMidpoint + 1}. {clause}
              </Text>
            ))}
          </View>
        </View>
        <View style={styles.signatures}>
          <Text style={styles.signature}>SALONU KİRAYA VEREN</Text>
          <Text style={styles.signature}>SALONU KİRALAYAN</Text>
        </View>
        <Text style={styles.footer}>
          Bu belge sistem tarafından oluşturulmuştur. İmzalanmadan önce
          taraflarca kontrol edilmelidir.
        </Text>
      </Page>
    </Document>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}
export function renderContract(job: JobRecord, version: number) {
  return renderToBuffer(<Contract job={job} version={version} />);
}
