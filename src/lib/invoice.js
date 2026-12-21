import { formatDate } from "@/lib/format";

const ascii = (value) =>
  String(value ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, "?")
    .trim();

const money = (value) =>
  `BDT ${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const kg = (value) =>
  `${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })} kg`;

export const invoiceFileName = (order) =>
  `KrishiHaat-Invoice-${order.tranId || order._id}.pdf`;

export async function downloadInvoice(order) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.autoTable ?? autoTableModule.default;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const green = [46, 125, 80];
  const dark = [28, 32, 30];
  const muted = [110, 118, 112];

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...green);
  doc.text("KrishiHaat", margin, 54);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text("Pre-order marketplace for Bangladeshi harvests", margin, 68);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...dark);
  doc.text("INVOICE", pageWidth - margin, 50, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  doc.text(
    `Invoice No: ${ascii(order.tranId || order._id)}`,
    pageWidth - margin,
    64,
    { align: "right" },
  );
  doc.text(
    `Order date: ${formatDate(order.createdAt)}`,
    pageWidth - margin,
    76,
    { align: "right" },
  );
  if (order.harvestDate) {
    doc.text(
      `Harvest date: ${formatDate(order.harvestDate)}`,
      pageWidth - margin,
      88,
      { align: "right" },
    );
  }

  doc.setDrawColor(222, 226, 222);
  doc.setLineWidth(0.8);
  doc.line(margin, 100, pageWidth - margin, 100);

  // Billed to / Harvest from
  const colWidth = contentWidth / 2 - 10;
  const leftX = margin;
  const rightX = margin + contentWidth / 2 + 10;
  let leftY = 122;
  let rightY = 122;

  const sectionTitle = (text, x, y) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...dark);
    doc.text(text, x, y);
    return y + 15;
  };

  const detailLine = (text, x, y, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...(bold ? dark : muted));
    const lines = doc.splitTextToSize(ascii(text), colWidth);
    lines.forEach((line, index) => {
      doc.text(line, x, y + index * 12.5);
    });
    return y + Math.max(lines.length, 1) * 12.5 + 2;
  };

  leftY = sectionTitle("BILLED TO", leftX, leftY);
  leftY = detailLine(order.buyerName, leftX, leftY, true);
  if (order.buyerEmail) leftY = detailLine(order.buyerEmail, leftX, leftY);
  if (order.buyerPhone) leftY = detailLine(order.buyerPhone, leftX, leftY);
  if (order.deliveryAddress) {
    leftY = detailLine(order.deliveryAddress, leftX, leftY);
  }
  if (order.deliveryDistrict) {
    leftY = detailLine(order.deliveryDistrict, leftX, leftY);
  }

  rightY = sectionTitle("HARVEST FROM", rightX, rightY);
  rightY = detailLine(order.farmName, rightX, rightY, true);
  if (order.operatorEmail) {
    rightY = detailLine(order.operatorEmail, rightX, rightY);
  }
  if (order.batchTitle) {
    rightY = detailLine(order.batchTitle, rightX, rightY);
  }

  let y = Math.max(leftY, rightY) + 10;

  // Order status block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...dark);
  doc.text("PAYMENT & ORDER", margin, y);
  y += 15;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...muted);
  doc.text(
    `Payment status: ${ascii(order.paymentStatus || "unpaid")}    Order status: ${ascii(
      order.status || "",
    )}    Transaction ID: ${ascii(order.tranId || "-")}`,
    margin,
    y,
  );
  y += 18;

  const quantity = Number(order.quantityKg || 0);
  const pricePerKg = Number(order.pricePerKg || 0);
  const lineTotal = quantity * pricePerKg;
  const deliveryCharge = Number(order.deliveryCharge || 0);
  const totalAmount = Number(order.totalAmount || lineTotal + deliveryCharge);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [
      [
        "Item",
        "Farm",
        "Quantity",
        "Price per kg",
        "Delivery",
        "Total",
      ],
    ],
    body: [
      [
        ascii(
          order.batchTitle
            ? `${order.batchTitle}${order.cropName ? ` (${order.cropName})` : ""}`
            : order.cropName || "Harvest order",
        ),
        ascii(order.farmName || "-"),
        kg(quantity),
        money(pricePerKg),
        money(deliveryCharge),
        money(lineTotal),
      ],
    ],
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 7,
      textColor: dark,
      lineColor: [222, 226, 222],
      lineWidth: 0.5,
      valign: "top",
    },
    headStyles: {
      fillColor: green,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    columnStyles: {
      0: { cellWidth: 140 },
      1: { cellWidth: 100 },
      2: { cellWidth: 58, halign: "right" },
      3: { cellWidth: 70, halign: "right" },
      4: { cellWidth: 62, halign: "right" },
      5: { cellWidth: 85, halign: "right" },
    },
  });

  y =
    (doc.lastAutoTable?.finalY ?? y + 60) + 22;
  if (y > pageHeight - 160) {
    doc.addPage();
    y = 60;
  }

  // Totals
  const totalsX = pageWidth - margin;
  const labelX = totalsX - 150;
  const totals = [
    ["Subtotal", money(lineTotal)],
    ["Delivery charge", money(deliveryCharge)],
    ["Total paid", money(totalAmount)],
  ];

  totals.forEach(([label, value], index) => {
    const isTotal = index === totals.length - 1;
    if (isTotal) {
      doc.setDrawColor(222, 226, 222);
      doc.line(labelX, y - 12, totalsX, y - 12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(...dark);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...muted);
    }
    doc.text(label, labelX, y);
    doc.text(value, totalsX, y, { align: "right" });
    y += isTotal ? 18 : 15;
  });

  // Footer
  doc.setDrawColor(222, 226, 222);
  doc.line(margin, pageHeight - 70, pageWidth - margin, pageHeight - 70);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  doc.text(
    "Thank you for supporting Bangladeshi farmers. This is a computer-generated invoice.",
    margin,
    pageHeight - 52,
  );
  doc.text(
    `Generated by KrishiHaat - ${ascii(order.tranId || order._id)}`,
    margin,
    pageHeight - 40,
  );

  doc.save(invoiceFileName(order));
}
