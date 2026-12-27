"use client";
import { api, day, useData } from "../api";
import { ErrorNote, PageHead, Table } from "../ui";

export default function Customers() {
  const { data, error, reload } = useData<any[]>("/customers");
  return (
    <>
      <PageHead title="Customers" sub="Block stops cash on delivery for that account" />
      <ErrorNote text={error} />
      <Table
        heads={["Name", "Email", "Phone", "Orders", "Joined", ""]}
        loading={!data}
        rows={(data ?? []).map((c) => [
          c.name, c.email, c.phone ?? "—", c._count.orders, day(c.createdAt),
          <button key="b" className="link" onClick={async () => { await api(`/customers/${c.id}`, "PATCH", { blocked: !c.blocked }); reload(); }}>
            {c.blocked ? "Unblock" : "Block"}
          </button>,
        ])}
      />
    </>
  );
}
