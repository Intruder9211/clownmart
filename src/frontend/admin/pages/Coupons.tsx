"use client";
import { useState } from "react";
import { api, rupees, useData } from "../api";
import { ErrorNote, Field, Modal, PageHead, Table } from "../ui";

export default function Coupons() {
  const { data, error, reload } = useData<any[]>("/coupons");
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHead title="Coupons" sub="Discount codes for your website">
        <button className="btn" onClick={() => setAdding(true)}>+ Coupon</button>
      </PageHead>
      <ErrorNote text={error} />
      <Table
        heads={["Code", "Discount", "Minimum", "Used", ""]}
        loading={!data}
        rows={(data ?? []).map((c) => [
          <b key="c">{c.code}</b>,
          c.percent ? `${c.percent}%` : rupees(c.flat),
          rupees(c.minTotal),
          `${c.used} / ${c.usageLimit}`,
          <button key="t" className="link" onClick={async () => { await api("/coupons", "PATCH", { code: c.code, active: !c.active }); reload(); }}>
            {c.active ? "Turn off" : "Turn on"}
          </button>,
        ])}
      />
      {adding && (
        <Modal
          title="New coupon"
          onClose={() => setAdding(false)}
          onSubmit={async (f) => {
            const value = Number(f.get("value"));
            await api("/coupons", "POST", {
              code: f.get("code"),
              [f.get("type") === "percent" ? "percent" : "flat"]: value,
              minTotal: Number(f.get("minTotal")),
              usageLimit: Number(f.get("usageLimit")),
            });
            reload();
          }}
        >
          <Field label="Code"><input name="code" required minLength={3} /></Field>
          <Field label="Type"><select name="type"><option value="percent">Percent</option><option value="flat">Flat ₹</option></select></Field>
          <Field label="Value"><input name="value" type="number" min={1} required /></Field>
          <Field label="Minimum order ₹"><input name="minTotal" type="number" min={0} defaultValue={0} /></Field>
          <Field label="Total uses allowed"><input name="usageLimit" type="number" min={1} defaultValue={100} /></Field>
        </Modal>
      )}
    </>
  );
}
