"use client";
import { useState } from "react";
import { api, day, useData } from "../api";
import { ErrorNote, PageHead, Table } from "../ui";

export default function Reviews() {
  const { data, error, reload } = useData<any[]>("/reviews");
  const [problem, setProblem] = useState("");
  return (
    <>
      <PageHead title="Reviews" sub="Remove only abusive or fake reviews" />
      <ErrorNote text={error || problem} />
      <Table
        heads={["Date", "Product", "Customer", "Rating", "Comment", ""]}
        loading={!data}
        rows={(data ?? []).map((r) => [
          day(r.createdAt), r.product.name, r.customer.email, "★".repeat(r.rating), r.comment || "—",
          <button
            key="d"
            className="link"
            onClick={async () => {
              if (!confirm("Delete this review?")) return;
              try {
                await api(`/reviews/${r.id}`, "DELETE");
                reload();
              } catch (e) {
                setProblem((e as Error).message);
              }
            }}
          >
            Delete
          </button>,
        ])}
      />
    </>
  );
}
