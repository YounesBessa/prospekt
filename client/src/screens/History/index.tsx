import React, { useState } from "react";
import AppLayout from "@components/AppLayout";
import {
  AsyncBlock,
  ButtonLink,
  Card,
  CardHeader,
  PageHeader,
  PageTitle,
  Select,
  Subtitle,
} from "@components/ui";
import { NotesTable } from "@components/Lists";
import { useAuth } from "@context/AuthContext";
import useApi from "@hooks/useApi";
import type { Note, User } from "@typeDefs/api";

const History: React.FC = () => {
  const { user } = useAuth();
  const sales = user?.type === "sales";
  const [contact, setContact] = useState("");
  const users = useApi<User[]>(sales ? "/users?type=customer,prospect" : null);
  const notes = useApi<Note[]>(
    user ? `/notes${contact ? `?user=${contact}` : ""}` : null
  );

  return (
    <AppLayout title="History">
      <PageHeader>
        <div>
          <PageTitle>History</PageTitle>
          <Subtitle>
            {sales
              ? "Every call, e-mail, quote and payment, newest first."
              : "Everything that happened on your account."}
          </Subtitle>
        </div>
        {sales && (
          <ButtonLink href="/notes">
            <i className="ri-add-line" /> Add note
          </ButtonLink>
        )}
      </PageHeader>
      <Card>
        <CardHeader title="Activity">
          {sales && (
            <div style={{ width: 260 }}>
              <Select
                aria-label="Filter by contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              >
                <option value="">All contacts</option>
                {users.data?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.company ?? u.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </CardHeader>
        <AsyncBlock
          loading={notes.loading}
          error={notes.error}
          empty={!notes.data?.length}
          emptyText="Nothing logged yet."
        >
          {notes.data && <NotesTable notes={notes.data} showUser={sales} />}
        </AsyncBlock>
      </Card>
    </AppLayout>
  );
};

export default History;
