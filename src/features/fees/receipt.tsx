"use client";

import { Printer } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ToolButton } from "@/components/erp/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Receipt } from "@/data/finance";

export function ReceiptDialog({ receipt, onClose }: { receipt: Receipt | null; onClose: () => void }) {
  return (
    <Dialog open={!!receipt} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Fee receipt</DialogTitle><DialogDescription>{receipt?.receiptNo}</DialogDescription></DialogHeader>
        {receipt && (
          <div className="print-area rounded-xl border border-border bg-white p-5 text-[#111]">
            <div className="flex items-center gap-3 border-b border-dashed border-[#ccc] pb-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#1b2a6b] text-[13px] font-bold text-white">MV</div>
              <div><div className="text-[14px] font-bold leading-tight">Meridian Valley International School</div><div className="text-[10.5px] text-[#666]">Sector 21, Dwarka, New Delhi · Fee Receipt</div></div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
              {[["Receipt no.", receipt.receiptNo], ["Date", formatDate(receipt.date)], ["Student", receipt.student], ["Class", receipt.classKey], ["Invoice", receipt.invoiceNo], ["Mode", receipt.mode], ["Reference", receipt.reference], ["Collected by", receipt.collectedBy]].map(([k, v]) => <div key={k}><dt className="text-[10px] uppercase tracking-wide text-[#777]">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-[#eef0fa] px-4 py-3"><span className="text-[12px] font-medium">Amount received</span><span className="num text-[20px] font-bold text-[#1b2a6b]">{formatCurrency(receipt.amount)}</span></div>
            <p className="mt-3 text-center text-[10px] text-[#888]">This is a computer-generated receipt for demonstration purposes.</p>
          </div>
        )}
        <div className="no-print flex justify-end"><ToolButton variant="primary" icon={Printer} onClick={() => window.print()}>Print receipt</ToolButton></div>
      </DialogContent>
    </Dialog>
  );
}
