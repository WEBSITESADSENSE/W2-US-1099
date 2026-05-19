export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceLedgerState {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  contractorName: string;
  contractorAddress: string;
  contractorTaxIdLabel: string;
  clientName: string;
  clientAddress: string;
  lineItems: InvoiceLineItem[];
  businessExpenses: number;
  federalIncomeReservePercent: number;
  paymentTerms: string;
  form1099DisclosureAccepted: boolean;
  notes: string;
}

export interface LineItemComputed {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface FinancialLedgerSummary {
  lineItems: LineItemComputed[];
  grossSubtotal: number;
  businessExpenses: number;
  netProfit: number;
  seTaxableBase: number;
  estimatedSeTaxHoldback: number;
  federalIncomeReserve: number;
  totalTaxHoldback: number;
  adjustedNetTakeHome: number;
  effectiveSeRatePercent: number;
}

export interface InvoiceExportPayload {
  exportedAt: string;
  ledger: InvoiceLedgerState;
  summary: FinancialLedgerSummary;
}
