import type {
  FinancialLedgerSummary,
  InvoiceLedgerState,
  InvoiceLineItem,
  LineItemComputed,
} from "@/types/invoice";

/** IRS Schedule SE: 92.35% of net profit is subject to SE tax. */
const SE_TAXABLE_NET_FACTOR = 0.9235;

/** Combined Social Security (12.4%) + Medicare (2.9%) self-employment rate. */
const COMBINED_SE_RATE = 0.153;

/** Social Security wage base — 2025 IRS figure (planning estimate for 2026 workflows). */
const SOCIAL_SECURITY_WAGE_BASE = 176_100;

const SOCIAL_SECURITY_RATE = 0.124;
const MEDICARE_RATE = 0.029;

export function createLineItemId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultLineItem(): InvoiceLineItem {
  return {
    id: createLineItemId(),
    description: "Professional services",
    quantity: 8,
    rate: 125,
  };
}

export function createDefaultLedger(): InvoiceLedgerState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    invoiceNumber: `INV-${new Date().getFullYear()}-001`,
    invoiceDate: today,
    dueDate: today,
    contractorName: "",
    contractorAddress: "",
    contractorTaxIdLabel: "Tax ID / EIN (optional)",
    clientName: "",
    clientAddress: "",
    lineItems: [createDefaultLineItem()],
    businessExpenses: 0,
    federalIncomeReservePercent: 22,
    paymentTerms: "Net 15 — US independent contractor (1099-NEC may apply)",
    form1099DisclosureAccepted: false,
    notes: "",
  };
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export function computeLineAmount(quantity: number, rate: number): number {
  const q = sanitizeNonNegative(quantity);
  const r = sanitizeNonNegative(rate);
  return roundCurrency(q * r);
}

/**
 * Models IRS self-employment tax with Social Security wage-base cap on the
 * 12.4% portion and unlimited 2.9% Medicare on the SE taxable base.
 */
export function computeEstimatedSeTax(seTaxableBase: number): number {
  const base = sanitizeNonNegative(seTaxableBase);
  if (base === 0) {
    return 0;
  }

  const socialSecurityTax = Math.min(base, SOCIAL_SECURITY_WAGE_BASE) * SOCIAL_SECURITY_RATE;
  const medicareTax = base * MEDICARE_RATE;
  return roundCurrency(socialSecurityTax + medicareTax);
}

export function computeFinancialSummary(
  ledger: InvoiceLedgerState,
): FinancialLedgerSummary {
  const lineItems: LineItemComputed[] = ledger.lineItems.map((item) => {
    const quantity = sanitizeNonNegative(item.quantity);
    const rate = sanitizeNonNegative(item.rate);
    return {
      id: item.id,
      description: item.description.trim() || "Untitled service",
      quantity,
      rate,
      amount: computeLineAmount(quantity, rate),
    };
  });

  const grossSubtotal = roundCurrency(
    lineItems.reduce((sum, row) => sum + row.amount, 0),
  );
  const businessExpenses = roundCurrency(sanitizeNonNegative(ledger.businessExpenses));
  const netProfit = roundCurrency(Math.max(0, grossSubtotal - businessExpenses));
  const seTaxableBase = roundCurrency(netProfit * SE_TAXABLE_NET_FACTOR);
  const estimatedSeTaxHoldback = computeEstimatedSeTax(seTaxableBase);

  const federalPercent = Math.min(
    50,
    Math.max(0, sanitizeNonNegative(ledger.federalIncomeReservePercent)),
  );
  const federalIncomeReserve = roundCurrency(netProfit * (federalPercent / 100));
  const totalTaxHoldback = roundCurrency(estimatedSeTaxHoldback + federalIncomeReserve);
  const adjustedNetTakeHome = roundCurrency(Math.max(0, grossSubtotal - totalTaxHoldback));

  const effectiveSeRatePercent =
    netProfit > 0
      ? roundCurrency((estimatedSeTaxHoldback / netProfit) * 100)
      : 0;

  return {
    lineItems,
    grossSubtotal,
    businessExpenses,
    netProfit,
    seTaxableBase,
    estimatedSeTaxHoldback,
    federalIncomeReserve,
    totalTaxHoldback,
    adjustedNetTakeHome,
    effectiveSeRatePercent,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function buildLedgerClipboardSummary(
  ledger: InvoiceLedgerState,
  summary: FinancialLedgerSummary,
): string {
  const divider = "─".repeat(52);
  const lineRows = summary.lineItems
    .map(
      (row) =>
        `${row.description.padEnd(28).slice(0, 28)} │ ${row.quantity.toFixed(2).padStart(7)} │ ${formatUsd(row.rate).padStart(10)} │ ${formatUsd(row.amount).padStart(12)}`,
    )
    .join("\n");

  return [
    "US 1099 INDEPENDENT CONTRACTOR — FINANCIAL LEDGER SUMMARY",
    divider,
    `Invoice #: ${ledger.invoiceNumber || "—"}`,
    `Invoice date: ${ledger.invoiceDate || "—"} · Due: ${ledger.dueDate || "—"}`,
    `Contractor: ${ledger.contractorName || "—"}`,
    `Client: ${ledger.clientName || "—"}`,
    divider,
    "LINE ITEMS (Qty/Hrs × Rate = Amount)",
    "Description                  │   Qty   │      Rate │       Amount",
    lineRows || "— no line items —",
    divider,
    `Gross Subtotal              ${formatUsd(summary.grossSubtotal).padStart(22)}`,
    `Business Expenses           ${formatUsd(summary.businessExpenses).padStart(22)}`,
    `Net Profit (pre-tax)        ${formatUsd(summary.netProfit).padStart(22)}`,
    `SE Taxable Base (92.35%)    ${formatUsd(summary.seTaxableBase).padStart(22)}`,
    `Estimated SE Tax Holdback   ${formatUsd(summary.estimatedSeTaxHoldback).padStart(22)}`,
    `Federal Income Reserve (${ledger.federalIncomeReservePercent}%)`,
    `${"".padStart(28)}${formatUsd(summary.federalIncomeReserve).padStart(22)}`,
    `Total Tax Holdback          ${formatUsd(summary.totalTaxHoldback).padStart(22)}`,
    `Adjusted Net Take-Home      ${formatUsd(summary.adjustedNetTakeHome).padStart(22)}`,
    divider,
    "Generated locally — no data left this browser session.",
    `Planning constants: SE ${(COMBINED_SE_RATE * 100).toFixed(1)}% on ${(SE_TAXABLE_NET_FACTOR * 100).toFixed(2)}% of net; SS wage base $${SOCIAL_SECURITY_WAGE_BASE.toLocaleString("en-US")}.`,
  ].join("\n");
}

export function buildExportPayload(
  ledger: InvoiceLedgerState,
  summary: FinancialLedgerSummary,
): { blob: Blob; filename: string } {
  const payload = {
    exportedAt: new Date().toISOString(),
    ledger,
    summary,
  };
  const json = JSON.stringify(payload, null, 2);
  const slug = ledger.invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, "_") || "invoice";
  return {
    blob: new Blob([json], { type: "application/json" }),
    filename: `${slug}-ledger-export.json`,
  };
}
