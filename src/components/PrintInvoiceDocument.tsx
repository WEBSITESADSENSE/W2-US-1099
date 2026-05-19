import type { InvoiceLedgerState } from "@/types/invoice";
import { computeFinancialSummary, formatUsd } from "@/utils/invoiceTaxEngine";

interface PrintInvoiceDocumentProps {
  ledger: InvoiceLedgerState;
}

export function PrintInvoiceDocument({ ledger }: PrintInvoiceDocumentProps) {
  const summary = computeFinancialSummary(ledger);

  return (
    <article
      id="print-invoice-document"
      className="print-invoice-document hidden"
      aria-hidden="true"
    >
      <header className="print-invoice-header">
        <div>
          <h1 className="print-invoice-title">INVOICE</h1>
          <p className="print-invoice-meta">
            <span>Invoice # {ledger.invoiceNumber || "—"}</span>
            <span> · </span>
            <span>Date {ledger.invoiceDate || "—"}</span>
            <span> · </span>
            <span>Due {ledger.dueDate || "—"}</span>
          </p>
          {ledger.paymentTerms ? (
            <p className="print-invoice-terms">{ledger.paymentTerms}</p>
          ) : null}
        </div>
      </header>

      <div className="print-invoice-parties">
        <section>
          <h2 className="print-party-label">From</h2>
          <p className="print-party-name">{ledger.contractorName || "—"}</p>
          {ledger.contractorAddress ? (
            <p className="print-party-address">{ledger.contractorAddress}</p>
          ) : null}
        </section>
        <section>
          <h2 className="print-party-label">Bill to</h2>
          <p className="print-party-name">{ledger.clientName || "—"}</p>
          {ledger.clientAddress ? (
            <p className="print-party-address">{ledger.clientAddress}</p>
          ) : null}
        </section>
      </div>

      <table className="print-line-table">
        <thead>
          <tr>
            <th scope="col">Description</th>
            <th scope="col">Qty / Hrs</th>
            <th scope="col">Rate</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {summary.lineItems.map((row) => (
            <tr key={row.id}>
              <td>{row.description}</td>
              <td>{row.quantity.toFixed(2)}</td>
              <td>{formatUsd(row.rate)}</td>
              <td>{formatUsd(row.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="print-total-label">
              Amount due
            </td>
            <td className="print-total-value">{formatUsd(summary.grossSubtotal)}</td>
          </tr>
        </tfoot>
      </table>

      {ledger.notes.trim() ? (
        <section className="print-notes">
          <h2 className="print-party-label">Notes</h2>
          <p>{ledger.notes.trim()}</p>
        </section>
      ) : null}
    </article>
  );
}
