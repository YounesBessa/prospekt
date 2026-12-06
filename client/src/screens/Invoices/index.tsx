import React, { useState } from "react";
import styled from "styled-components";
import AppLayout from "@components/AppLayout";
import {
  Alert,
  AsyncBlock,
  Button,
  Card,
  CardHeader,
  Empty,
  Field,
  Form,
  Grid,
  Input,
  PageHeader,
  PageTitle,
  Select,
  Status,
  Subtitle,
} from "@components/ui";
import { customerLabel, InvoicesTable } from "@components/Lists";
import { useAuth } from "@context/AuthContext";
import useApi from "@hooks/useApi";
import api, { errorMessage, fieldErrors } from "@services/api";
import { formatDate, formatMoney } from "@utils/format";
import type { Invoice, InvoiceStatus } from "@typeDefs/api";

const InvoiceEditor: React.FC<{
  invoice: Invoice;
  onSaved: () => void;
}> = ({ invoice, onSaved }) => {
  const [status, setStatus] = useState<InvoiceStatus>(invoice.status);
  const [paymentLink, setPaymentLink] = useState(invoice.paymentLink ?? "");
  const [dueAt, setDueAt] = useState(invoice.dueAt?.slice(0, 10) ?? "");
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
      await api.patch(`/invoices/${invoice.id}`, {
        status,
        paymentLink: paymentLink.trim() || null,
        dueAt: dueAt || null,
      });
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Form onSubmit={submit}>
      {error && <Alert tone="error">{error}</Alert>}
      {saved && <Alert tone="success">Invoice updated.</Alert>}
      <Field label="Status" error={errors.status}>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
        >
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="canceled">Canceled</option>
        </Select>
      </Field>
      <Field label="Due date" error={errors.dueAt}>
        <Input
          type="date"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
        />
      </Field>
      <Field
        label="Payment link (optional, e.g. a link from your payment provider)"
        error={errors.paymentLink}
      >
        <Input
          type="url"
          placeholder="https://pay.example.com/inv-2026-001"
          value={paymentLink}
          onChange={(e) => setPaymentLink(e.target.value)}
          aria-invalid={!!errors.paymentLink}
        />
      </Field>
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save invoice"}
      </Button>
    </Form>
  );
};

const PayLink: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  if (invoice.status !== "pending") {
    return (
      <Muted>
        {invoice.status === "paid" ? formatDate(invoice.paidAt) : "—"}
      </Muted>
    );
  }
  if (!invoice.paymentLink) {
    return <Muted>Bank transfer</Muted>;
  }
  return (
    <a href={invoice.paymentLink} target="_blank" rel="noopener noreferrer">
      Pay online <i className="ri-external-link-line" />
    </a>
  );
};

const Invoices: React.FC = () => {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi<Invoice[]>(
    user ? "/invoices" : null
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const sales = user?.type === "sales";
  const selected = data?.find((i) => i.id === selectedId) ?? null;

  return (
    <AppLayout title="Invoices">
      <PageHeader>
        <div>
          <PageTitle>Invoices</PageTitle>
          <Subtitle>
            {sales
              ? "Select an invoice to update its status, due date or payment link."
              : "Your invoices and how to pay them."}
          </Subtitle>
        </div>
      </PageHeader>
      <Grid
        $columns={sales ? "minmax(0, 1.7fr) minmax(0, 1fr)" : "minmax(0, 1fr)"}
      >
        <Card>
          <CardHeader title="All invoices" />
          <AsyncBlock
            loading={loading}
            error={error}
            empty={!data?.length}
            emptyText="No invoices yet."
          >
            {data && (
              <Clickable>
                <InvoicesTable
                  invoices={data}
                  showCustomer={sales}
                  maxHeight="70vh"
                  actions={(invoice) =>
                    sales ? (
                      <Button
                        $small
                        $variant={
                          invoice.id === selectedId ? "primary" : "ghost"
                        }
                        onClick={() => setSelectedId(invoice.id)}
                      >
                        Manage
                      </Button>
                    ) : (
                      <PayLink invoice={invoice} />
                    )
                  }
                />
              </Clickable>
            )}
          </AsyncBlock>
        </Card>
        {sales && (
          <Card>
            {selected ? (
              <>
                <CardHeader title={selected.number} />
                <Summary>
                  <span>Customer</span>
                  <strong>{customerLabel(selected.customer)}</strong>
                  <span>Issued</span>
                  <strong>{formatDate(selected.issuedAt)}</strong>
                  <span>Amount</span>
                  <strong>{formatMoney(selected.totalCents)}</strong>
                  <span>Status</span>
                  <div>
                    <Status status={selected.status} />
                  </div>
                </Summary>
                <InvoiceEditor
                  key={selected.id}
                  invoice={selected}
                  onSaved={reload}
                />
              </>
            ) : (
              <>
                <CardHeader title="Manage" />
                <Empty>Choose “Manage” on an invoice to edit it.</Empty>
              </>
            )}
          </Card>
        )}
      </Grid>
    </AppLayout>
  );
};

const Clickable = styled.div`
  td:last-child a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
`;

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.greyscale5};
`;

const Summary = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px 20px;
  margin-bottom: 24px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  span {
    color: ${({ theme }) => theme.colors.greyscale5};
  }
  strong {
    color: ${({ theme }) => theme.colors.greyscale2};
  }
`;

export default Invoices;
