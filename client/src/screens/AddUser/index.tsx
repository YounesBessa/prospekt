import React, { useState } from "react";
import AppLayout from "@components/AppLayout";
import {
  Alert,
  AsyncBlock,
  Card,
  CardHeader,
  Grid,
  PageHeader,
  PageTitle,
  Subtitle,
} from "@components/ui";
import { UserList } from "@components/Lists";
import UserForm from "@components/UserForm";
import useApi from "@hooks/useApi";
import { useAuth } from "@context/AuthContext";
import api from "@services/api";
import type { User } from "@typeDefs/api";

interface Created {
  user: User;
  email: "sent" | "disabled" | "failed" | "skipped";
}

const AddUser: React.FC = () => {
  const sales = useAuth().user?.type === "sales";
  const latest = useApi<User[]>(
    sales ? "/users?type=customer,prospect&limit=8" : null
  );
  const [created, setCreated] = useState<Created | null>(null);

  return (
    <AppLayout title="Add user" roles={["sales"]}>
      <PageHeader>
        <div>
          <PageTitle>Add user</PageTitle>
          <Subtitle>
            Register a new prospect, or a customer who can sign in to see their
            quotes and invoices.
          </Subtitle>
        </div>
      </PageHeader>
      <Grid $columns="minmax(0, 1.2fr) minmax(0, 1fr)">
        <Card>
          <CardHeader title="New user" />
          {created && (
            <div style={{ marginBottom: 18 }}>
              <Alert tone="success">
                {created.user.company ?? created.user.name} was added as a{" "}
                {created.user.type}.
                {created.email === "sent" && " A welcome e-mail was sent."}
                {created.email === "failed" &&
                  " The welcome e-mail could not be sent."}
                {created.email === "disabled" &&
                  " The welcome e-mail was not sent: e-mails are disabled in the demo."}
              </Alert>
            </div>
          )}
          <UserForm
            mode="admin"
            submitLabel="Create user"
            onSubmit={async (values) => {
              const company = values.kind === "company";
              const res = await api.post<Created>("/users", {
                type: values.type,
                kind: values.kind,
                name: values.name,
                company: company ? values.company : null,
                siret: company ? values.siret : null,
                vatNumber: company ? values.vatNumber : null,
                email: values.email,
                tel: values.tel,
                password:
                  values.type === "customer" && values.password
                    ? values.password
                    : null,
              });
              setCreated(res.data);
              latest.reload();
            }}
          />
        </Card>
        <Card>
          <CardHeader title="Recently added" />
          <AsyncBlock
            loading={latest.loading}
            error={latest.error}
            empty={!latest.data?.length}
            emptyText="No users yet."
          >
            {latest.data && <UserList users={latest.data} showSince />}
          </AsyncBlock>
        </Card>
      </Grid>
    </AppLayout>
  );
};

export default AddUser;
