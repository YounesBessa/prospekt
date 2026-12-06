import React from "react";
import AppLayout from "@components/AppLayout";
import {
  AsyncBlock,
  ButtonLink,
  Card,
  CardHeader,
  Grid,
  PageHeader,
  PageTitle,
  SpanCard,
  Stat,
  StatGrid,
  Subtitle,
} from "@components/ui";
import {
  InvoicesTable,
  NotesTable,
  QuotesTable,
  UserList,
} from "@components/Lists";
import { useAuth } from "@context/AuthContext";
import useApi from "@hooks/useApi";
import { formatMoney } from "@utils/format";
import type { Dashboard as DashboardData } from "@typeDefs/api";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, error, loading } = useApi<DashboardData>(
    user ? "/dashboard" : null
  );
  const sales = user?.type === "sales";
  const firstName = user?.name.split(" ")[0] ?? "";

  const block = (empty: boolean, text: string, node: React.ReactNode) => (
    <AsyncBlock loading={loading} error={error} empty={empty} emptyText={text}>
      {node}
    </AsyncBlock>
  );

  return (
    <AppLayout title="Dashboard">
      <PageHeader>
        <div>
          <PageTitle>Dashboard</PageTitle>
          <Subtitle>
            Hello {firstName}, here is what happened recently.
          </Subtitle>
        </div>
        {sales && <ButtonLink href="/quotes">New quote</ButtonLink>}
      </PageHeader>

      {data && (
        <StatGrid>
          {sales ? (
            <>
              <Stat
                icon="ri-user-search-line"
                label="Prospects"
                value={String(data.stats.prospects)}
              />
              <Stat
                icon="ri-team-line"
                label="Customers"
                value={String(data.stats.customers)}
              />
            </>
          ) : (
            <Stat
              icon="ri-file-list-3-line"
              label="Quotes awaiting answer"
              value={formatMoney(data.stats.quotesOpenCents)}
            />
          )}
          {sales && (
            <Stat
              icon="ri-file-list-3-line"
              label="Open quotes"
              value={formatMoney(data.stats.quotesOpenCents)}
            />
          )}
          <Stat
            icon="ri-time-line"
            label="Invoices to be paid"
            value={formatMoney(data.stats.invoicesPendingCents)}
          />
          {!sales && (
            <Stat
              icon="ri-checkbox-circle-line"
              label="Invoices paid"
              value={formatMoney(data.stats.invoicesPaidCents)}
            />
          )}
        </StatGrid>
      )}

      <Grid $columns="minmax(0, 2fr) minmax(0, 0.8fr)">
        <Grid $columns="minmax(0, 1fr) minmax(0, 1fr)">
          <Card>
            <CardHeader title="Quotes">
              <ButtonLink href="/quotes" $small $variant="ghost">
                See all
              </ButtonLink>
            </CardHeader>
            {block(
              !data?.quotes.length,
              "No quotes yet.",
              data && (
                <QuotesTable
                  quotes={data.quotes}
                  compact
                  showCustomer={sales}
                />
              )
            )}
          </Card>
          <Card>
            <CardHeader title="Invoices">
              <ButtonLink href="/invoices" $small $variant="ghost">
                See all
              </ButtonLink>
            </CardHeader>
            {block(
              !data?.invoices.length,
              "No invoices yet.",
              data && (
                <InvoicesTable
                  invoices={data.invoices}
                  compact
                  showCustomer={sales}
                />
              )
            )}
          </Card>
          {sales && (
            <SpanCard $cols={2}>
              <CardHeader title="Latest users">
                <ButtonLink href="/add-user" $small>
                  Add user
                </ButtonLink>
              </CardHeader>
              {block(
                !data?.users.length,
                "No users yet.",
                data && <UserList users={data.users} showSince />
              )}
            </SpanCard>
          )}
        </Grid>
        <Card>
          <CardHeader title="History">
            <ButtonLink href="/history" $small $variant="ghost">
              See all
            </ButtonLink>
          </CardHeader>
          {block(
            !data?.notes.length,
            "Nothing logged yet.",
            data && <NotesTable notes={data.notes} compact showUser={sales} />
          )}
        </Card>
      </Grid>
    </AppLayout>
  );
};

export default Dashboard;
