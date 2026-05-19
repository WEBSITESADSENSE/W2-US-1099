from pathlib import Path

T = "div"
o = "<"
c = ">"
eo = f"</{T}>"
path = Path(__file__).resolve().parents[1] / "src" / "app" / "page.tsx"

page = f'''"use client";

import {{ useCallback, useMemo, useState, type ReactNode }} from "react";
import type {{ InvoiceLedgerState, InvoiceLineItem }} from "@/types/invoice";
import {{
  buildExportPayload,
  buildLedgerClipboardSummary,
  computeFinancialSummary,
  computeLineAmount,
  createDefaultLedger,
  createLineItemId,
  formatUsd,
}} from "@/utils/invoiceTaxEngine";

function PageShell({{ children }}: {{ children: ReactNode }}) {{
  return {o}{T} className="flex min-h-screen flex-col"{{c}}{{children}}{eo};
}}

function ActionButton({{
  label,
  onClick,
  primary,
  danger,
}}: {{
  label: string;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
}}) {{
  const base =
    "rounded-lg px-4 py-2.5 text-xs font-bold tracking-wide uppercase transition focus:outline-none focus:ring-2 focus:ring-amber-500/60";
  const variant = danger
    ? "border border-red-900/60 bg-red-950/40 text-red-200 hover:bg-red-900/30"
    : primary
      ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
      : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50";
  return (
    {o}button type="button" onClick={{onClick}} className={{`${{base}} ${{variant}}`}}{c}
      {{label}}
    {eo.replace(T, "button")}
  );
}}

function AdSlotAbove() {{
  return (
    {o}{T}
      id="adsense-above-fold"
      className="no-print flex min-h-[90px] w-full items-center justify-center border-b border-slate-800 bg-slate-950/80"
      aria-hidden="true"
    {c}
      {o}span className="text-[10px] tracking-[0.35em] text-slate-600 uppercase"{c}
        [ Contractor Monetization Node ]
      {eo.replace(T, "span")}
    {eo}
  );
}}

function AdSlotMid() {{
  return (
    {o}{T}
      id="adsense-inline-mid"
      className="no-print my-6 flex min-h-[250px] w-full items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/50"
      aria-hidden="true"
    {c}
      {o}span className="text-[10px] tracking-[0.35em] text-slate-600 uppercase"{c}
        [ Inline Ledger Sponsorship ]
      {eo.replace(T, "span")}
    {eo}
  );
}}

export default function InvoiceEnginePage() {{
  const [ledger, setLedger] = useState<InvoiceLedgerState>(createDefaultLedger);
  const [actionMessage, setActionMessage] = useState<string>("");

  const summary = useMemo(() => computeFinancialSummary(ledger), [ledger]);

  const updateLedger = useCallback(
    <K extends keyof InvoiceLedgerState>(key: K, value: InvoiceLedgerState[K]) => {{
      setLedger((prev) => ({{ ...prev, [key]: value }}));
    }},
    [],
  );

  const updateLineItem = useCallback((id: string, patch: Partial<InvoiceLineItem>) => {{
    setLedger((prev) => ({{
      ...prev,
      lineItems: prev.lineItems.map((item) =>
        item.id === id ? {{ ...item, ...patch }} : item,
      ),
    }}));
  }}, []);

  const addLineItem = useCallback(() => {{
    setLedger((prev) => ({{
      ...prev,
      lineItems: [
        ...prev.lineItems,
        {{ id: createLineItemId(), description: "", quantity: 1, rate: 0 }},
      ],
    }}));
  }}, []);

  const removeLineItem = useCallback((id: string) => {{
    setLedger((prev) => {{
      if (prev.lineItems.length <= 1) return prev;
      return {{ ...prev, lineItems: prev.lineItems.filter((item) => item.id !== id) }};
    }});
  }}, []);

  const handleResetCanvas = useCallback(() => {{
    setLedger(createDefaultLedger());
    setActionMessage("Canvas reset — default line matrix restored.");
  }}, []);

  const handleCopyLedger = useCallback(async () => {{
    const text = buildLedgerClipboardSummary(ledger, summary);
    try {{
      await navigator.clipboard.writeText(text);
      setActionMessage("Financial ledger summary copied to clipboard.");
    }} catch {{
      setActionMessage("Clipboard blocked — use the preview panel below.");
    }}
  }}, [ledger, summary]);

  const handleExportJson = useCallback(() => {{
    const {{ blob, filename }} = buildExportPayload(ledger, summary);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    setActionMessage(`Exported ${{filename}} locally.`);
  }}, [ledger, summary]);

  const handlePrint = useCallback(() => {{
    window.print();
  }}, []);

  const clipboardPreview = useMemo(
    () => buildLedgerClipboardSummary(ledger, summary),
    [ledger, summary],
  );

  return (
    {o}PageShell{c}
      {o}AdSlotAbove /{c}

      {o}main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-10"{c}
        {o}header className="no-print mb-6 border-l-4 border-amber-500 pl-4"{c}
          {o}p className="text-[11px] font-semibold tracking-[0.28em] text-amber-400 uppercase"{c}
            Client-Side Ledger · Zero Server Persistence
          {eo.replace(T, "p")}
          {o}h1 className="mt-2 text-2xl font-black tracking-tight text-slate-50 md:text-3xl"{c}
            US 1099 Independent Contractor Invoice Engine
          {eo.replace(T, "h1")}
          {o}p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400"{c}
            Model billable work, project IRS self-employment holdbacks, and export a
            print-ready corporate invoice — entirely inside your browser memory.
          {eo.replace(T, "p")}
        {eo.replace(T, "header")}

        {o}{T} className="no-print mb-6 flex flex-wrap gap-2"{c}
          {o}ActionButton label="Copy Financial Ledger Summary" onClick={{handleCopyLedger}} primary /{c}
          {o}ActionButton label="Export Raw Structured JSON" onClick={{handleExportJson}} /{c}
          {o}ActionButton label="Reset Canvas Engine" onClick={{handleResetCanvas}} danger /{c}
          {o}ActionButton label="Print Invoice" onClick={{handlePrint}} /{c}
        {eo}

        {{actionMessage ? (
          {o}p className="no-print mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-200"{c}
            {{actionMessage}}
          {eo.replace(T, "p")}
        ) : null}}

        {o}{T} className="grid grid-cols-1 gap-6 md:grid-cols-3"{c}
          {o}section
            className="print-invoice-surface md:col-span-2 space-y-5 rounded-2xl border border-slate-800 bg-[#0f141f] p-5 shadow-xl"
            aria-label="Invoice editor"
          {c}
            {o}{T} className="invoice-print-header hidden"{c}
              {o}h2 className="text-xl font-bold text-slate-900"{c}INVOICE{eo.replace(T, "h2")}
              {o}p className="text-sm text-slate-600"{c}
                #{{ledger.invoiceNumber || "—"}} · {{ledger.invoiceDate}}
              {eo.replace(T, "p")}
            {eo}

            {o}{T} className="grid grid-cols-1 gap-4 sm:grid-cols-2"{c}
              <Field label="Invoice #" value={{ledger.invoiceNumber}} onChange={{(v) => updateLedger("invoiceNumber", v)}} />
              <Field label="Invoice date" value={{ledger.invoiceDate}} onChange={{(v) => updateLedger("invoiceDate", v)}} type="date" />
              <Field label="Due date" value={{ledger.dueDate}} onChange={{(v) => updateLedger("dueDate", v)}} type="date" />
              <Field label="Payment terms" value={{ledger.paymentTerms}} onChange={{(v) => updateLedger("paymentTerms", v)}} />
            {eo}

            {o}{T} className="grid grid-cols-1 gap-4 md:grid-cols-2"{c}
              <TextArea label="Contractor (From)" value={{ledger.contractorName}} onChange={{(v) => updateLedger("contractorName", v)}} rows={{2}} placeholder="Legal name" />
              <TextArea label="Client (Bill To)" value={{ledger.clientName}} onChange={{(v) => updateLedger("clientName", v)}} rows={{2}} placeholder="Company or individual" />
              <TextArea label="Contractor address" value={{ledger.contractorAddress}} onChange={{(v) => updateLedger("contractorAddress", v)}} rows={{3}} />
              <TextArea label="Client address" value={{ledger.clientAddress}} onChange={{(v) => updateLedger("clientAddress", v)}} rows={{3}} />
            {eo}

            {o}{T} className="rounded-xl border border-slate-800 bg-[#0b0f19] p-4"{c}
              {o}{T} className="mb-3 flex flex-wrap items-center justify-between gap-2"{c}
                {o}h3 className="text-sm font-bold tracking-wider text-amber-400 uppercase"{c}
                  Dynamic Line-Item Engine
                {eo.replace(T, "h3")}
                {o}button
                  type="button"
                  onClick={{addLineItem}}
                  className="no-print rounded-md border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/10"
                {c}
                  + Add row
                {eo.replace(T, "button")}
              {eo}

              {o}{T} className="space-y-3"{c}
                {{ledger.lineItems.map((item, index) => {{
                  const amount = computeLineAmount(item.quantity, item.rate);
                  return (
                    {o}{T}
                      key={{item.id}}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/30 p-3 sm:grid-cols-12"
                    {c}
                      {o}input
                        className="sm:col-span-4 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
                        placeholder="Description"
                        value={{item.description}}
                        onChange={{(e) => updateLineItem(item.id, {{ description: e.target.value }})}}
                      /{c}
                      {o}input
                        type="number"
                        min={{0}}
                        step={{0.25}}
                        className="sm:col-span-2 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                        value={{item.quantity}}
                        onChange={{(e) =>
                          updateLineItem(item.id, {{ quantity: Number(e.target.value) || 0 }})
                        }}
                      /{c}
                      {o}input
                        type="number"
                        min={{0}}
                        step={{0.01}}
                        className="sm:col-span-2 rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                        value={{item.rate}}
                        onChange={{(e) =>
                          updateLineItem(item.id, {{ rate: Number(e.target.value) || 0 }})
                        }}
                      /{c}
                      {o}p className="sm:col-span-3 self-center font-mono text-sm font-bold text-amber-400 break-all"{c}
                        {{formatUsd(amount)}}
                      {eo.replace(T, "p")}
                      {o}button
                        type="button"
                        onClick={{() => removeLineItem(item.id)}}
                        disabled={{ledger.lineItems.length <= 1}}
                        className="no-print sm:col-span-1 rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-400 hover:border-red-800 hover:text-red-300 disabled:opacity-30"
                        aria-label={{`Remove line item ${{index + 1}}`}}
                      {c}
                        ✕
                      {eo.replace(T, "button")}
                    {eo}
                  );
                }})}}
              {eo}

              {o}{T} className="mt-4 flex justify-end border-t border-slate-800 pt-3"{c}
                {o}p className="text-sm text-slate-400"{c}
                  Gross subtotal:{eo.replace(T, "p")}
                {o}p className="ml-3 font-mono text-lg font-black text-amber-400"{c}
                  {{formatUsd(summary.grossSubtotal)}}
                {eo.replace(T, "p")}
              {eo}
            {eo}

            <AdSlotMid />

            {o}{T} className="grid grid-cols-1 gap-4 sm:grid-cols-2"{c}
              <NumberField
                label="Business expenses (planning)"
                value={{ledger.businessExpenses}}
                onChange={{(v) => updateLedger("businessExpenses", v)}}
              />
              <NumberField
                label="Federal income reserve %"
                value={{ledger.federalIncomeReservePercent}}
                onChange={{(v) => updateLedger("federalIncomeReservePercent", v)}}
                max={{50}}
              />
            {eo}

            <TextArea
              label="Notes / scope"
              value={{ledger.notes}}
              onChange={{(v) => updateLedger("notes", v)}}
              rows={{3}}
            />

            {o}label className="no-print flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-sm text-slate-300"{c}
              {o}input
                type="checkbox"
                checked={{ledger.form1099DisclosureAccepted}}
                onChange={{(e) => updateLedger("form1099DisclosureAccepted", e.target.checked)}}
                className="mt-1"
              /{c}
              {o}span{c}
                I understand that US payers may issue Form 1099-NEC when payments to an
                independent contractor meet IRS reporting thresholds. This tool is a
                planning aid, not tax or legal advice.
              {eo.replace(T, "span")}
            {eo.replace(T, "label")}
          {eo.replace(T, "section")}

          {o}aside className="calc-matrix-card md:col-span-1"{c}
            {o}{T} className="sticky top-4 space-y-4 rounded-2xl border border-slate-800 bg-[#0f141f] p-5"{c}
              {o}h3 className="text-sm font-bold tracking-wider text-amber-400 uppercase"{c}
                Calculation Matrix
              {eo.replace(T, "h3")}
              <Metric label="Gross subtotal" value={{formatUsd(summary.grossSubtotal)}} highlight />
              <Metric label="Net profit" value={{formatUsd(summary.netProfit)}} />
              <Metric label="SE taxable base" value={{formatUsd(summary.seTaxableBase)}} />
              <Metric
                label="Est. SE tax holdback"
                value={{formatUsd(summary.estimatedSeTaxHoldback)}}
                highlight
              />
              <Metric label="Federal reserve" value={{formatUsd(summary.federalIncomeReserve)}} />
              <Metric label="Total holdback" value={{formatUsd(summary.totalTaxHoldback)}} />
              {o}{T} className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4"{c}
                {o}p className="text-xs font-semibold tracking-wider text-amber-300 uppercase"{c}
                  Adjusted net take-home
                {eo.replace(T, "p")}
                {o}p className="mt-1 font-mono text-2xl font-black text-amber-400 break-all"{c}
                  {{formatUsd(summary.adjustedNetTakeHome)}}
                {eo.replace(T, "p")}
                {o}p className="mt-2 text-[11px] text-slate-500"{c}
                  Effective SE rate on net: {{summary.effectiveSeRatePercent.toFixed(2)}}%
                {eo.replace(T, "p")}
              {eo}
            {eo}
          {eo.replace(T, "aside")}
        {eo}

        {o}section className="no-print mt-8 rounded-xl border border-slate-800 bg-[#0f141f] p-4"{c}
          {o}h3 className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase"{c}
            Clipboard preview
          {eo.replace(T, "h3")}
          {o}pre className="max-h-48 overflow-auto rounded-lg bg-[#0b0f19] p-3 font-mono text-[11px] leading-relaxed text-slate-400 break-all whitespace-pre-wrap"{c}
            {{clipboardPreview}}
          {eo.replace(T, "pre")}
        {eo.replace(T, "section")}
      {eo.replace(T, "main")}
    {eo.replace(T, "PageShell")}
  );
}}

function Metric({{
  label,
  value,
  highlight,
}}: {{
  label: string;
  value: string;
  highlight?: boolean;
}}) {{
  return (
    {o}{T} className="flex items-center justify-between gap-2 border-b border-slate-800/80 py-2 last:border-0"{c}
      {o}span className="text-xs text-slate-400"{c}{{label}}{eo.replace(T, "span")}
      {o}span
        className={{`font-mono text-sm font-semibold break-all ${{highlight ? "text-amber-400" : "text-slate-200"}}`}}
      {c}
        {{value}}
      {eo.replace(T, "span")}
    {eo}
  );
}}

function Field({{
  label,
  value,
  onChange,
  type = "text",
}}: {{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}}) {{
  return (
    {o}label className="block"{c}
      {o}span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"{c}
        {{label}}
      {eo.replace(T, "span")}
      {o}input
        type={{type}}
        value={{value}}
        onChange={{(e) => onChange(e.target.value)}}
        className="w-full rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
      /{c}
    {eo.replace(T, "label")}
  );
}}

function TextArea({{
  label,
  value,
  onChange,
  rows,
  placeholder,
}}: {{
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
  placeholder?: string;
}}) {{
  return (
    {o}label className="block"{c}
      {o}span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"{c}
        {{label}}
      {eo.replace(T, "span")}
      {o}textarea
        rows={{rows}}
        value={{value}}
        placeholder={{placeholder}}
        onChange={{(e) => onChange(e.target.value)}}
        className="w-full resize-y rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-slate-100 break-all focus:border-amber-500 focus:outline-none"
      {c}{{""}}{eo.replace(T, "textarea")}
    {eo.replace(T, "label")}
  );
}}

function NumberField({{
  label,
  value,
  onChange,
  max = 1000000,
}}: {{
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}}) {{
  return (
    {o}label className="block"{c}
      {o}span className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"{c}
        {{label}}
      {eo.replace(T, "span")}
      {o}input
        type="number"
        min={{0}}
        max={{max}}
        step={{0.01}}
        value={{value}}
        onChange={{(e) => onChange(Number(e.target.value) || 0)}}
        className="w-full rounded-md border border-slate-700 bg-[#0b0f19] px-3 py-2 text-sm text-amber-300 focus:border-amber-500 focus:outline-none"
      /{c}
    {eo.replace(T, "label")}
  );
}}
'''

path.write_text(page)
print("wrote", path, "bytes", path.stat().st_size)