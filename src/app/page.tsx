"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { InvoiceLedgerState, InvoiceLineItem } from "@/types/invoice";
import { BrandLogo } from "@/components/BrandLogo";
import { PrintInvoiceDocument } from "@/components/PrintInvoiceDocument";
import {
  buildExportPayload,
  buildLedgerClipboardSummary,
  computeFinancialSummary,
  computeLineAmount,
  createDefaultLedger,
  createLineItemId,
  formatUsd,
} from "@/utils/invoiceTaxEngine";

function PageShell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col">{children}</div>;
}

function ActionButton({
  label,
  onClick,
  primary,
  danger,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
}) {
  const base =
    "rounded-lg px-4 py-2.5 text-xs font-bold tracking-wide uppercase transition focus:outline-none focus:ring-2 focus:ring-amber-500/60";
  const variant = danger
    ? "border border-red-900/60 bg-red-950/40 text-red-200 hover:bg-red-900/30"
    : primary
      ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
      : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50";
  return (
    <button type="button" onClick={onClick} className={`${base} ${variant}`}>
      {label}
    </button>
  );
}

function AdSlotAbove() {
  return (
    <div
      id="adsense-above-fold"
      className="no-print flex min-h-[90px] w-full items-center justify-center border-b border-slate-800 bg-slate-950/80"
      aria-hidden="true"
    >
      <span className="text-[10px] tracking-[0.35em] text-slate-600 uppercase">
        [ Contractor Monetization Node ]
      </span>
    </div>
  );
}

function AdSlotMid() {
  return (
    <div
      id="adsense-inline-mid"
      className="no-print my-6 flex min-h-[250px] w-full items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/50"
      aria-hidden="true"
    >
      <span className="text-[10px] tracking-[0.35em] text-slate-600 uppercase">
        [ Inline Ledger Sponsorship ]
      </span>
    </div>
  );
}

export default function InvoiceEnginePage() {
  const [ledger, setLedger] = useState<InvoiceLedgerState>(createDefaultLedger);
  const [actionMessage, setActionMessage] = useState<string>("");

  const summary = useMemo(() => computeFinancialSummary(ledger), [ledger]);

  const updateLedger = useCallback(
    <K extends keyof InvoiceLedgerState>(key: K, value: InvoiceLedgerState[K]) => {
      setLedger((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const updateLineItem = useCallback((id: string, patch: Partial<InvoiceLineItem>) => {
    setLedger((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  }, []);

  const addLineItem = useCallback(() => {
    setLedger((prev) => ({
      ...prev,
      lineItems: [
        ...prev.lineItems,
        { id: createLineItemId(), description: "", quantity: 1, rate: 0 },
      ],
    }));
  }, []);

  const removeLineItem = useCallback((id: string) => {
    setLedger((prev) => {
      if (prev.lineItems.length <= 1) return prev;
      return { ...prev, lineItems: prev.lineItems.filter((item) => item.id !== id) };
    });
  }, []);

  const handleResetCanvas = useCallback(() => {
    setLedger(createDefaultLedger());
    setActionMessage("Canvas reset — default line matrix restored.");
  }, []);

  const handleCopyLedger = useCallback(async () => {
    const text = buildLedgerClipboardSummary(ledger, summary);
    try {
      await navigator.clipboard.writeText(text);
      setActionMessage("Financial ledger summary copied to clipboard.");
    } catch {
      setActionMessage("Clipboard blocked — use the preview panel below.");
    }
  }, [ledger, summary]);

  const handleExportJson = useCallback(() => {
    const { blob, filename } = buildExportPayload(ledger, summary);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    setActionMessage(`Exported ${filename} locally.`);
  }, [ledger, summary]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const clipboardPreview = useMemo(
    () => buildLedgerClipboardSummary(ledger, summary),
    [ledger, summary],
  );

  return (
    <PageShell>
      <PrintInvoiceDocument ledger={ledger} />

      <AdSlotAbove />

      <main className="screen-workspace no-print mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-10">
        <header className="no-print mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
          <div
            className="flex shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-[#0f141f] p-2.5 shadow-[0_0_0_1px_rgba(245,158,11,0.12)]"
            aria-hidden="true"
          >
            <BrandLogo size={48} />
          </div>
          <div className="min-w-0 border-l-4 border-amber-500 pl-4">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-amber-400 uppercase">
              Client-Side Ledger · Zero Server Persistence
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-50 md:text-3xl">
              US 1099 Independent Contractor Invoice Engine
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Model billable work, project IRS self-employment holdbacks, and export a
              print-ready corporate invoice — entirely inside your browser memory.
            </p>
          </div>
        </header>

        <div className="no-print mb-6 flex flex-wrap gap-2">
          <ActionButton label="Copy Financial Ledger Summary" onClick={handleCopyLedger} primary />
          <ActionButton label="Export Raw Structured JSON" onClick={handleExportJson} />
          <ActionButton label="Reset Canvas Engine" onClick={handleResetCanvas} danger />
          <ActionButton label="Print Invoice" onClick={handlePrint} />
        </div>

        {actionMessage ? (
          <p className="no-print mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
            {actionMessage}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <section
            className="print-invoice-surface md:col-span-2 space-y-5 rounded-2xl border border-slate-800 bg-[#0f141f] p-5 shadow-xl"
            aria-label="Invoice editor"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Invoice #" value={ledger.invoiceNumber} onChange={(v) => updateLedger("invoiceNumber", v)} />
              <Field label="Invoice date" value={ledger.invoiceDate} onChange={(v) => updateLedger("invoiceDate", v)} type="date" />
              <Field label="Due date" value={ledger.dueDate} onChange={(v) => updateLedger("dueDate", v)} type="date" />
              <Field label="Payment terms" value={ledger.paymentTerms} onChange={(v) => updateLedger("paymentTerms", v)} />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextArea label="Contractor (From)" value={ledger.contractorName} onChange={(v) => updateLedger("contractorName", v)} rows={2} placeholder="Legal name" />
              <TextArea label="Client (Bill To)" value={ledger.clientName} onChange={(v) => updateLedger("clientName", v)} rows={2} placeholder="Company or individual" />
              <TextArea label="Contractor address" value={ledger.contractorAddress} onChange={(v) => updateLedger("contractorAddress", v)} rows={3} />
              <TextArea label="Client address" value={ledger.clientAddress} onChange={(v) => updateLedger("clientAddress", v)} rows={3} />
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0b0f19] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold tracking-wider text-amber-400 uppercase">
                  Dynamic Line-Item Engine
                </h3>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="no-print rounded-md border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/10"
                >
                  + Add row
                </button>
              </div>

              <div className="space-y-3">
                {ledger.lineItems.map((item, index) => {
                  const amount = computeLineAmount(item.quantity, item.rate);
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/30 p-3 sm:grid-cols-12"
                    >
                      <input
                        className="sm:col-span-4 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateLineItem(item.id, { description: e.target.value })}
                      />
                      <input
                        type="number"
                        min={0}
                        step={0.25}
                        className="sm:col-span-2 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(item.id, { quantity: Number(e.target.value) || 0 })
                        }
                      />
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        className="sm:col-span-2 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                        value={item.rate}
                        onChange={(e) =>
                          updateLineItem(item.id, { rate: Number(e.target.value) || 0 })
                        }
                      />
                      <p className="sm:col-span-3 self-center font-mono text-sm font-bold text-amber-400 break-all">
                        {formatUsd(amount)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        disabled={ledger.lineItems.length <= 1}
                        className="no-print sm:col-span-1 rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-400 hover:border-red-800 hover:text-red-300 disabled:opacity-30"
                        aria-label={`Remove line item ${index + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-end border-t border-slate-800 pt-3">
                <p className="text-sm text-slate-400">
                  Gross subtotal:</p>
                <p className="ml-3 font-mono text-lg font-black text-amber-400">
                  {formatUsd(summary.grossSubtotal)}
                </p>
              </div>
            </div>

            <AdSlotMid />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                label="Business expenses (planning)"
                value={ledger.businessExpenses}
                onChange={(v) => updateLedger("businessExpenses", v)}
              />
              <NumberField
                label="Federal income reserve %"
                value={ledger.federalIncomeReservePercent}
                onChange={(v) => updateLedger("federalIncomeReservePercent", v)}
                max={50}
              />
            </div>

            <TextArea
              label="Notes / scope"
              value={ledger.notes}
              onChange={(v) => updateLedger("notes", v)}
              rows={3}
            />

            <label className="no-print flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={ledger.form1099DisclosureAccepted}
                onChange={(e) => updateLedger("form1099DisclosureAccepted", e.target.checked)}
                className="mt-1"
              />
              <span>
                I understand that US payers may issue Form 1099-NEC when payments to an
                independent contractor meet IRS reporting thresholds. This tool is a
                planning aid, not tax or legal advice.
              </span>
            </label>
          </section>

          <aside className="calc-matrix-card md:col-span-1">
            <div className="sticky top-4 space-y-4 rounded-2xl border border-slate-800 bg-[#0f141f] p-5">
              <h3 className="text-sm font-bold tracking-wider text-amber-400 uppercase">
                Calculation Matrix
              </h3>
              <Metric label="Gross subtotal" value={formatUsd(summary.grossSubtotal)} highlight />
              <Metric label="Net profit" value={formatUsd(summary.netProfit)} />
              <Metric label="SE taxable base" value={formatUsd(summary.seTaxableBase)} />
              <Metric
                label="Est. SE tax holdback"
                value={formatUsd(summary.estimatedSeTaxHoldback)}
                highlight
              />
              <Metric label="Federal reserve" value={formatUsd(summary.federalIncomeReserve)} />
              <Metric label="Total holdback" value={formatUsd(summary.totalTaxHoldback)} />
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  Adjusted net take-home
                </p>
                <p className="mt-1 font-mono text-2xl font-black text-amber-400 break-all">
                  {formatUsd(summary.adjustedNetTakeHome)}
                </p>
                <p className="mt-2 text-[11px] text-slate-500">
                  Effective SE rate on net: {summary.effectiveSeRatePercent.toFixed(2)}%
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section className="no-print mt-8 rounded-xl border border-slate-800 bg-[#0f141f] p-4">
          <h3 className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Clipboard preview
          </h3>
          <pre className="max-h-48 overflow-auto rounded-lg bg-[#0b0f19] p-3 font-mono text-[11px] leading-relaxed text-slate-400 break-all whitespace-pre-wrap">
            {clipboardPreview}
          </pre>
        </section>
      </main>
    </PageShell>
  );
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 py-2 last:border-0">
      <span className="text-xs text-slate-400">{label}</span>
      <span
        className={`font-mono text-sm font-semibold break-all ${highlight ? "text-amber-400" : "text-slate-200"}`}
      >
        {value}
      </span>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        {label}
      </span>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  max = 1000000,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        {label}
      </span>
      <input
        type="number"
        min={0}
        max={max}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-amber-300 focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}
