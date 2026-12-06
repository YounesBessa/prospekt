import React, { useState } from "react";
import AppLayout from "@components/AppLayout";
import {
  Alert,
  AsyncBlock,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  Field,
  Form,
  Grid,
  PageHeader,
  PageTitle,
  Select,
  Subtitle,
  Textarea,
} from "@components/ui";
import { NotesTable } from "@components/Lists";
import useApi from "@hooks/useApi";
import { useAuth } from "@context/AuthContext";
import api, { errorMessage, fieldErrors } from "@services/api";
import type { Note, User } from "@typeDefs/api";

export const NOTE_CATEGORIES = [
  "Outgoing call",
  "Incoming call",
  "Email sent",
  "Meeting",
  "Note",
];

const Notes: React.FC = () => {
  const sales = useAuth().user?.type === "sales";
  const notes = useApi<Note[]>(sales ? "/notes?limit=30" : null);
  const users = useApi<User[]>(sales ? "/users?type=customer,prospect" : null);
  const [targetId, setTargetId] = useState("");
  const [type, setType] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    setSaved(false);
    try {
      await api.post("/notes", {
        targetId: Number(targetId) || null,
        type,
        content,
      });
      setContent("");
      setSaved(true);
      notes.reload();
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout title="Notes" roles={["sales"]}>
      <PageHeader>
        <div>
          <PageTitle>Notes</PageTitle>
          <Subtitle>
            Log calls, e-mails and meetings with your contacts.
          </Subtitle>
        </div>
      </PageHeader>
      <Grid $columns="minmax(0, 1.4fr) minmax(0, 1fr)">
        <Card>
          <CardHeader title="Latest activity">
            <ButtonLink href="/history" $small $variant="ghost">
              See all
            </ButtonLink>
          </CardHeader>
          <AsyncBlock
            loading={notes.loading}
            error={notes.error}
            empty={!notes.data?.length}
            emptyText="Nothing logged yet."
          >
            {notes.data && <NotesTable notes={notes.data} maxHeight="70vh" />}
          </AsyncBlock>
        </Card>
        <Card>
          <CardHeader title="Add a note" />
          <Form onSubmit={submit}>
            {error && <Alert tone="error">{error}</Alert>}
            {saved && <Alert tone="success">Note saved.</Alert>}
            <Field label="Contact" error={errors.targetId}>
              <Select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                aria-invalid={!!errors.targetId}
              >
                <option value="" disabled>
                  {users.loading ? "Loading…" : "Select a contact"}
                </option>
                {users.data?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.company ? `${u.company} (${u.name})` : u.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Category" error={errors.type}>
              <Select
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-invalid={!!errors.type}
              >
                <option value="" disabled>
                  Select an action
                </option>
                {NOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description" error={errors.content}>
              <Textarea
                rows={5}
                placeholder="Called about the website redesign, will send a quote on Monday…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                aria-invalid={!!errors.content}
              />
            </Field>
            <Button type="submit" disabled={busy || !targetId || !type}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </Form>
        </Card>
      </Grid>
    </AppLayout>
  );
};

export default Notes;
