import React, { useState } from "react";
import AppLayout from "@components/AppLayout";
import {
  AsyncBlock,
  ButtonLink,
  Card,
  CardHeader,
  Grid,
  Input,
  PageHeader,
  PageTitle,
  Subtitle,
} from "@components/ui";
import { UserList } from "@components/Lists";
import useApi from "@hooks/useApi";
import { useAuth } from "@context/AuthContext";
import type { User } from "@typeDefs/api";

const matches = (user: User, query: string) =>
  [user.name, user.company, user.email]
    .filter(Boolean)
    .some((v) => v!.toLowerCase().includes(query.toLowerCase()));

const Users: React.FC = () => {
  const sales = useAuth().user?.type === "sales";
  const { data, error, loading } = useApi<User[]>(
    sales ? "/users?type=customer,prospect" : null
  );
  const [query, setQuery] = useState("");
  const filtered = (data ?? []).filter((u) => matches(u, query));
  const prospects = filtered.filter((u) => u.type === "prospect");
  const customers = filtered.filter((u) => u.type === "customer");

  return (
    <AppLayout title="Users" roles={["sales"]}>
      <PageHeader>
        <div>
          <PageTitle>Users</PageTitle>
          <Subtitle>
            Prospects you are working on and existing customers.
          </Subtitle>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={{ width: 260 }}>
            <Input
              type="search"
              placeholder="Search a name, company or e-mail"
              aria-label="Search users"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <ButtonLink href="/add-user">
            <i className="ri-user-add-line" /> Add user
          </ButtonLink>
        </div>
      </PageHeader>
      <Grid>
        <Card>
          <CardHeader title={`Prospects (${prospects.length})`} />
          <AsyncBlock
            loading={loading}
            error={error}
            empty={!prospects.length}
            emptyText="No prospects."
          >
            <UserList users={prospects} showSince />
          </AsyncBlock>
        </Card>
        <Card>
          <CardHeader title={`Customers (${customers.length})`} />
          <AsyncBlock
            loading={loading}
            error={error}
            empty={!customers.length}
            emptyText="No customers."
          >
            <UserList users={customers} showSince />
          </AsyncBlock>
        </Card>
      </Grid>
    </AppLayout>
  );
};

export default Users;
