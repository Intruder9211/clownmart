"use client";
import { useState } from "react";
import { api, useData } from "../api";
import { ErrorNote, Field, Modal, PageHead, Table } from "../ui";

export default function Staff() {
  const { data, error, reload } = useData<any[]>("/admins");
  const [adding, setAdding] = useState(false);
  const [reset, setReset] = useState<any>(null);
  const [problem, setProblem] = useState("");
  return (
    <>
      <PageHead title="Staff" sub="Only the owner can see this page">
        <button className="btn" onClick={() => setAdding(true)}>+ Staff</button>
      </PageHead>
      <ErrorNote text={error || problem} />
      <Table
        heads={["Name", "Email", "Role", "Login", ""]}
        loading={!data}
        rows={(data ?? []).map((a) => [
          a.name, a.email, a.role.toLowerCase(), a.active ? "On" : "Off",
          <div key="a" className="row end">
            <button className="link" onClick={() => setReset(a)}>New password</button>
            <button
              className="link"
              onClick={async () => {
                try {
                  await api(`/admins/${a.id}`, "PATCH", { active: !a.active });
                  setProblem("");
                  reload();
                } catch (e) {
                  setProblem((e as Error).message);
                }
              }}
            >
              {a.active ? "Turn off" : "Turn on"}
            </button>
          </div>,
        ])}
      />
      {adding && (
        <Modal title="New login" onClose={() => setAdding(false)} onSubmit={async (f) => { await api("/admins", "POST", Object.fromEntries(f)); reload(); }}>
          <Field label="Name"><input name="name" required minLength={2} /></Field>
          <Field label="Email"><input name="email" type="email" required /></Field>
          <Field label="Password (10+ characters)"><input name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
          <Field label="Role"><select name="role"><option value="STAFF">Staff</option><option value="OWNER">Owner</option></select></Field>
        </Modal>
      )}
      {reset && (
        <Modal title={`New password for ${reset.name}`} onClose={() => setReset(null)} onSubmit={async (f) => { await api(`/admins/${reset.id}`, "PATCH", { password: f.get("password") }); }}>
          <Field label="Password (10+ characters)"><input name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
        </Modal>
      )}
    </>
  );
}
