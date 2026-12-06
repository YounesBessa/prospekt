import React, { useState } from "react";
import { useRouter } from "next/router";
import NextLink from "next/link";
import styled from "styled-components";
import AppLayout from "@components/AppLayout";
import {
  Alert,
  AsyncBlock,
  Button,
  ButtonLink,
  Card,
  PageHeader,
  PageTitle,
  Status,
  Subtitle,
  Table,
  TableWrapper,
} from "@components/ui";
import { customerLabel } from "@components/Lists";
import { useAuth } from "@context/AuthContext";
import useApi from "@hooks/useApi";
import api, { errorMessage } from "@services/api";
import { formatDate, formatMoney } from "@utils/format";
import type { Quote, QuoteStatus } from "@typeDefs/api";

const nextStatuses: Record<QuoteStatus, QuoteStatus[]> = {
  draft: ["sent"],
  sent: ["accepted", "declined"],
  accepted: [],
  declined: [],
};

const salesLabel: Record<QuoteStatus, string> = {
  draft: "Draft",
  sent: "Mark as sent",
  accepted: "Mark as accepted",
  declined: "Mark as declined",
};

// A customer answers a quote that was sent to them.
const answerLabel: Record<QuoteStatus, string> = {
  ...salesLabel,
  accepted: "Accept quote",
  declined: "Decline",
};

const QuoteDetail: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const id = typeof router.query.id === "string" ? router.query.id : null;
  const {
    data: quote,
    error,
    loading,
    reload,
  } = useApi<Quote>(user && id ? `/quotes/${id}` : null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sales = user?.type === "sales";

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout title={quote ? `Quote ${quote.number}` : "Quote"}>
      <PageHeader>
        <div>
          <Back href="/quotes">
            <i className="ri-arrow-left-line" /> All quotes
          </Back>
          <PageTitle>{quote ? `Quote ${quote.number}` : "Quote"}</PageTitle>
          {quote && (
            <Subtitle>
              Created {formatDate(quote.createdAt)}
              {quote.author ? ` by ${quote.author.name}` : ""}
              {quote.validUntil
                ? ` · valid until ${formatDate(quote.validUntil)}`
                : ""}
            </Subtitle>
          )}
        </div>
        {quote && (
          <Actions>
            {(sales || quote.status === "sent") &&
              nextStatuses[quote.status].map((status) => (
                <Button
                  key={status}
                  $variant={status === "declined" ? "danger" : "ghost"}
                  disabled={busy}
                  onClick={() =>
                    run(() => api.patch(`/quotes/${quote.id}`, { status }))
                  }
                >
                  {(sales ? salesLabel : answerLabel)[status]}
                </Button>
              ))}
            {sales && quote.status !== "declined" && !quote.invoiceId && (
              <Button
                disabled={busy}
                onClick={() =>
                  run(() => api.post(`/quotes/${quote.id}/invoice`))
                }
              >
                <i className="ri-bill-line" /> Create invoice
              </Button>
            )}
            {quote.invoiceId && (
              <ButtonLink href="/invoices" $variant="ghost">
                <i className="ri-bill-line" /> Invoiced
              </ButtonLink>
            )}
            <Button $variant="ghost" onClick={() => window.print()}>
              <i className="ri-printer-line" /> Print
            </Button>
          </Actions>
        )}
      </PageHeader>
      {actionError && (
        <div style={{ marginBottom: 16 }}>
          <Alert tone="error">{actionError}</Alert>
        </div>
      )}
      <AsyncBlock loading={loading || !id} error={error}>
        {quote && (
          <Paper>
            <Parties>
              <div>
                <Label>Customer</Label>
                <strong>{customerLabel(quote.customer)}</strong>
                {quote.customer.company && (
                  <span className="sub">{quote.customer.name}</span>
                )}
              </div>
              <div>
                <Label>Status</Label>
                <Status status={quote.status} />
              </div>
              <div>
                <Label>Amount incl. VAT</Label>
                <strong>{formatMoney(quote.totalCents)}</strong>
              </div>
            </Parties>
            <TableWrapper>
              <Table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Qty</th>
                    <th className="num">Unit price</th>
                    <th className="num">VAT</th>
                    <th className="num">Total excl. VAT</th>
                  </tr>
                </thead>
                <tbody>
                  {quote.items?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.name}
                        {item.description && (
                          <ItemDescription>{item.description}</ItemDescription>
                        )}
                      </td>
                      <td className="num">{item.quantity}</td>
                      <td className="num">
                        {formatMoney(item.unitPriceCents)}
                      </td>
                      <td className="num muted">{item.vatRate} %</td>
                      <td className="num">{formatMoney(item.totalCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrapper>
            <Totals>
              <span>Subtotal</span>
              <span>{formatMoney(quote.subtotalCents)}</span>
              <span>VAT</span>
              <span>{formatMoney(quote.vatCents)}</span>
              <strong>Total</strong>
              <strong>{formatMoney(quote.totalCents)}</strong>
            </Totals>
          </Paper>
        )}
      </AsyncBlock>
    </AppLayout>
  );
};

const Back = styled(NextLink)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale5};
  &:hover {
    color: ${({ theme }) => theme.colors.greyscale2};
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  @media print {
    display: none;
  }
`;

const Paper = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: 980px;
`;

const Parties = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 20px;
  font-family: ${({ theme }) => theme.family.secondary};
  div {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  strong {
    font-family: ${({ theme }) => theme.family.primary};
    font-size: 18px;
    color: ${({ theme }) => theme.colors.greyscale1};
  }
  .sub {
    color: ${({ theme }) => theme.colors.greyscale4};
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    grid-template-columns: 1fr;
  }
`;

const Label = styled.p`
  font-size: ${({ theme }) => theme.size.small};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.greyscale5};
`;

const ItemDescription = styled.span`
  display: block;
  margin-top: 4px;
  font-size: ${({ theme }) => theme.size.small};
  color: ${({ theme }) => theme.colors.greyscale5};
`;

const Totals = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 32px;
  min-width: 260px;
  margin-left: auto;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale4};
  span:nth-child(even),
  strong:nth-child(even) {
    text-align: right;
  }
  strong {
    padding-top: 10px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    font-family: ${({ theme }) => theme.family.primary};
    font-size: 20px;
    color: ${({ theme }) => theme.colors.greyscale1};
  }
`;

export default QuoteDetail;
