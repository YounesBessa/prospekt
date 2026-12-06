import React, { useReducer, useState } from "react";
import { useRouter } from "next/router";
import styled from "styled-components";
import AppLayout from "@components/AppLayout";
import {
  Alert,
  AsyncBlock,
  Button,
  Card,
  CardHeader,
  Field,
  Form,
  Grid,
  Input,
  PageHeader,
  PageTitle,
  Select,
  Subtitle,
} from "@components/ui";
import { QuotesTable } from "@components/Lists";
import { useAuth } from "@context/AuthContext";
import useApi from "@hooks/useApi";
import api, { errorMessage } from "@services/api";
import { formatMoney } from "@utils/format";
import {
  computeTotals,
  emptyRow,
  rowsReducer,
  rowsToItems,
  validRows,
} from "@utils/lineItems";
import type { Quote, User } from "@typeDefs/api";

const NewQuote: React.FC<{ onCreated: (quote: Quote) => void }> = ({
  onCreated,
}) => {
  const customers = useApi<User[]>("/users?type=customer,prospect");
  const [customerId, setCustomerId] = useState("");
  const [rows, dispatch] = useReducer(rowsReducer, undefined, () => [
    emptyRow(),
  ]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const items = rowsToItems(rows);
  const totals = computeTotals(
    items.map((i) => ({
      quantity: i.quantity,
      unitPriceCents: Number.isFinite(i.unitPriceCents) ? i.unitPriceCents : 0,
      vatRate: Number.isFinite(i.vatRate) ? i.vatRate : 0,
    }))
  );
  const canSubmit = customerId !== "" && validRows(rows) && !busy;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<Quote>("/quotes", {
        customerId: Number(customerId),
        items,
      });
      dispatch({ type: "reset" });
      setCustomerId("");
      onCreated(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="New quote" />
      <Form onSubmit={submit}>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Customer or prospect">
          <Select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            disabled={customers.loading}
          >
            <option value="" disabled>
              {customers.loading ? "Loading…" : "Select a customer"}
            </option>
            {customers.data?.map((u) => (
              <option key={u.id} value={u.id}>
                {u.company ? `${u.company} (${u.name})` : u.name}
                {u.type === "prospect" ? " · prospect" : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Lines>
          <LineHead aria-hidden="true">
            <span>Product or service</span>
            <span>Qty</span>
            <span>Unit price (€)</span>
            <span>VAT %</span>
            <span />
          </LineHead>
          {rows.map((row, index) => (
            <Line key={row.key}>
              <Input
                aria-label={`Item ${index + 1} name`}
                placeholder="Website"
                value={row.name}
                onChange={(e) =>
                  dispatch({
                    type: "update",
                    key: row.key,
                    patch: { name: e.target.value },
                  })
                }
              />
              <Input
                aria-label={`Item ${index + 1} quantity`}
                type="number"
                min={1}
                max={1000}
                value={row.quantity}
                onChange={(e) =>
                  dispatch({
                    type: "update",
                    key: row.key,
                    patch: {
                      quantity: Math.max(1, Number(e.target.value) || 1),
                    },
                  })
                }
              />
              <Input
                aria-label={`Item ${index + 1} unit price`}
                inputMode="decimal"
                placeholder="100"
                value={row.unitPrice}
                onChange={(e) =>
                  dispatch({
                    type: "update",
                    key: row.key,
                    patch: { unitPrice: e.target.value },
                  })
                }
              />
              <Input
                aria-label={`Item ${index + 1} VAT rate`}
                inputMode="decimal"
                value={row.vatRate}
                onChange={(e) =>
                  dispatch({
                    type: "update",
                    key: row.key,
                    patch: { vatRate: e.target.value },
                  })
                }
              />
              <RemoveButton
                type="button"
                aria-label={`Remove item ${index + 1}`}
                title="Remove this row"
                disabled={rows.length === 1}
                onClick={() => dispatch({ type: "remove", key: row.key })}
              >
                <i className="ri-delete-bin-line" />
              </RemoveButton>
            </Line>
          ))}
          <Button
            type="button"
            $variant="ghost"
            $small
            onClick={() => dispatch({ type: "add" })}
          >
            <i className="ri-add-line" /> Add item
          </Button>
        </Lines>
        <Totals>
          <span>Subtotal</span>
          <span>{formatMoney(totals.subtotal)}</span>
          <span>VAT</span>
          <span>{formatMoney(totals.vat)}</span>
          <strong>Total</strong>
          <strong>{formatMoney(totals.total)}</strong>
        </Totals>
        <Button type="submit" disabled={!canSubmit}>
          {busy ? "Saving…" : "Create quote"}
        </Button>
      </Form>
    </Card>
  );
};

const Quotes: React.FC = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { data, error, loading } = useApi<Quote[]>(user ? "/quotes" : null);
  const sales = user?.type === "sales";

  return (
    <AppLayout title="Quotes">
      <PageHeader>
        <div>
          <PageTitle>Quotes</PageTitle>
          <Subtitle>
            {sales
              ? "Every quote sent to prospects and customers."
              : "Quotes we prepared for you."}
          </Subtitle>
        </div>
      </PageHeader>
      <Grid $columns={sales ? "minmax(0, 1fr) minmax(0, 1fr)" : "1fr"}>
        <Card>
          <CardHeader title="All quotes" />
          <AsyncBlock
            loading={loading}
            error={error}
            empty={!data?.length}
            emptyText="No quotes yet."
          >
            {data && (
              <QuotesTable
                quotes={data}
                showCustomer={sales}
                maxHeight="70vh"
              />
            )}
          </AsyncBlock>
        </Card>
        {sales && (
          <NewQuote
            onCreated={(quote) => router.push(`/quote?id=${quote.id}`)}
          />
        )}
      </Grid>
    </AppLayout>
  );
};

const Lines = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
`;

const lineColumns = "minmax(0, 2.4fr) 70px minmax(0, 1fr) 70px 40px";

const LineHead = styled.div`
  display: grid;
  grid-template-columns: ${lineColumns};
  gap: 8px;
  width: 100%;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ theme }) => theme.size.small};
  color: ${({ theme }) => theme.colors.greyscale4};
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    display: none;
  }
`;

const Line = styled.div`
  display: grid;
  grid-template-columns: ${lineColumns};
  gap: 8px;
  width: 100%;
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    grid-template-columns: 1fr 1fr 1fr 40px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    & > :first-child {
      grid-column: 1 / -1;
    }
  }
`;

const RemoveButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  border: 1px solid rgba(242, 77, 77, 0.5);
  border-radius: 12px;
  background: transparent;
  color: ${({ theme }) => theme.colors.status3};
  font-size: 18px;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: rgba(242, 77, 77, 0.12);
  }
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const Totals = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 24px;
  margin-left: auto;
  min-width: 220px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale4};
  span:nth-child(even),
  strong:nth-child(even) {
    text-align: right;
  }
  strong {
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    font-family: ${({ theme }) => theme.family.primary};
    font-size: ${({ theme }) => theme.size.big};
    color: ${({ theme }) => theme.colors.greyscale1};
  }
`;

export default Quotes;
