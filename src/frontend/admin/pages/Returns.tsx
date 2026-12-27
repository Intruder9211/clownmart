"use client";
import { useState } from "react";
import { api, day, rupees, useData } from "../api";
import { Badge, ErrorNote, PageHead, Table } from "../ui";

const actions: Record<string, [string, string, boolean?][]> = {
  REQUESTED: [["Approve", "APPROVED"], ["Reject", "REJECTED"]],
  APPROVED: [["Received: good, add stock", "RECEIVED", true], ["Received: damaged", "RECEIVED"]],
  RECEIVED: [["Refund", "REFUNDED"]],
};

export default function Returns() {
  const { data, error, reload } = useData<any[]>("/returns");
  const [problem, setProblem] = useState("");
  return (
    <>
      <PageHead title="Returns" sub="Refund sends online payments back through Razorpay. Cash orders: pay the customer yourself" />
      <ErrorNote text={error || problem} />
      <Table
        heads={["Date", "Items", "Reason", "Amount", "Status", ""]}
        loading={!data}
        rows={(data ?? []).map((r) => [
          day(r.createdAt),
          r.order.items.map((i: any) => `${i.name} × ${i.quantity}`).join(", "),
          r.reason,
          rupees(r.order.total),
          <Badge key="s" value={r.status} />,
          <div key="a" className="row end">
            {(actions[r.status] ?? []).map(([label, status, restock]) => (
              <button
                key={label}
                className="link"
                onClick={async () => {
                  if (!confirm(`${label}?`)) return;
                  try {
                    await api(`/returns/${r.id}`, "PATCH", { status, restock: !!restock });
                    reload();
                  } catch (e) {
                    setProblem((e as Error).message);
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>,
        ])}
      />
    </>
  );
}
