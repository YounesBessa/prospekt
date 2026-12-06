import React from "react";
import { useRouter } from "next/router";
import styled from "styled-components";
import { Avatar, Status, Table, TableWrapper } from "@components/ui";
import { formatDate, formatMoney, initials, timeAgo } from "@utils/format";
import type { Invoice, Note, Quote, User, UserRef } from "@typeDefs/api";

export const customerLabel = (ref: UserRef): string =>
  ref.company ? ref.company : ref.name;

/** Quotes table; rows open the quote detail page. */
export const QuotesTable: React.FC<{
  quotes: Quote[];
  compact?: boolean;
  showCustomer?: boolean;
  maxHeight?: string;
}> = ({ quotes, compact, showCustomer = true, maxHeight }) => {
  const router = useRouter();
  return (
    <TableWrapper $maxHeight={maxHeight}>
      <Table>
        <thead>
          <tr>
            {(!compact || !showCustomer) && <th>#</th>}
            {showCustomer && <th>Customer</th>}
            {(!compact || !showCustomer) && <th>Status</th>}
            {(!compact || showCustomer) && <th>Date</th>}
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((quote) => (
            <tr
              key={quote.id}
              data-href={`/quote?id=${quote.id}`}
              onClick={() => router.push(`/quote?id=${quote.id}`)}
            >
              {(!compact || !showCustomer) && (
                <td className="muted nowrap">{quote.number}</td>
              )}
              {showCustomer && <td>{customerLabel(quote.customer)}</td>}
              {(!compact || !showCustomer) && (
                <td>
                  <Status status={quote.status} />
                </td>
              )}
              {(!compact || showCustomer) && (
                <td className="muted nowrap">{formatDate(quote.createdAt)}</td>
              )}
              <td className="num">{formatMoney(quote.totalCents)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </TableWrapper>
  );
};

/** Invoices table. `actions` renders an extra cell per row (status buttons, pay link). */
export const InvoicesTable: React.FC<{
  invoices: Invoice[];
  compact?: boolean;
  showCustomer?: boolean;
  maxHeight?: string;
  actions?: (invoice: Invoice) => React.ReactNode;
}> = ({ invoices, compact, showCustomer = true, maxHeight, actions }) => (
  <TableWrapper $maxHeight={maxHeight}>
    <Table>
      <thead>
        <tr>
          {(!compact || !showCustomer) && <th>#</th>}
          {showCustomer && <th>Customer</th>}
          <th>Status</th>
          {!compact && <th>Due</th>}
          <th className="num">Amount</th>
          {actions && <th className="num">Payment</th>}
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id}>
            {(!compact || !showCustomer) && (
              <td className="muted">{invoice.number}</td>
            )}
            {showCustomer && <td>{customerLabel(invoice.customer)}</td>}
            <td>
              <Status status={invoice.status} />
            </td>
            {!compact && (
              <td className="muted nowrap">{formatDate(invoice.dueAt)}</td>
            )}
            <td className="num">{formatMoney(invoice.totalCents)}</td>
            {actions && <td className="num">{actions(invoice)}</td>}
          </tr>
        ))}
      </tbody>
    </Table>
  </TableWrapper>
);

/** History of notes / events. */
export const NotesTable: React.FC<{
  notes: Note[];
  compact?: boolean;
  showUser?: boolean;
  maxHeight?: string;
}> = ({ notes, compact, showUser = true, maxHeight }) => (
  <TableWrapper $maxHeight={maxHeight}>
    <Table>
      <thead>
        <tr>
          <th>Action</th>
          {showUser && !compact && <th>User</th>}
          {!compact && <th>Notes</th>}
          <th className="num">Date</th>
        </tr>
      </thead>
      <tbody>
        {notes.map((note) => (
          <tr key={note.id}>
            <td>
              <NoteType>{note.type}</NoteType>
              {compact && showUser && (
                <SubLine>{customerLabel(note.target)}</SubLine>
              )}
            </td>
            {showUser && !compact && <td>{customerLabel(note.target)}</td>}
            {!compact && <td className="muted">{note.content ?? "—"}</td>}
            <td className="num muted" title={formatDate(note.createdAt)}>
              {timeAgo(note.createdAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  </TableWrapper>
);

const NoteType = styled.span`
  color: ${({ theme }) => theme.colors.greyscale2};
`;

const SubLine = styled.span`
  display: block;
  margin-top: 4px;
  font-size: ${({ theme }) => theme.size.small};
  color: ${({ theme }) => theme.colors.greyscale5};
`;

/** List of users with avatar, name/company, e-mail and "since" date. */
export const UserList: React.FC<{ users: User[]; showSince?: boolean }> = ({
  users,
  showSince,
}) => (
  <List>
    {users.map((user) => (
      <li key={user.id}>
        <Avatar>{initials(user.company ?? user.name)}</Avatar>
        <div className="who">
          <strong>{user.company ?? user.name}</strong>
          <span>
            {user.company ? `${user.name} · ` : ""}
            {user.email}
          </span>
        </div>
        {showSince && (
          <div className="since">
            <span>Since</span>
            {formatDate(user.createdAt)}
          </div>
        )}
      </li>
    ))}
  </List>
);

const List = styled.ul`
  display: flex;
  flex-direction: column;
  li {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 0;
    border-top: 1px solid rgba(250, 250, 250, 0.08);
  }
  li:first-child {
    border-top: none;
    padding-top: 0;
  }
  .who {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    font-family: ${({ theme }) => theme.family.secondary};
  }
  strong {
    color: ${({ theme }) => theme.colors.greyscale2};
  }
  .who span {
    overflow: hidden;
    font-size: ${({ theme }) => theme.size.medium};
    color: ${({ theme }) => theme.colors.greyscale5};
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .since {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    font-family: ${({ theme }) => theme.family.secondary};
    font-size: ${({ theme }) => theme.size.medium};
    color: ${({ theme }) => theme.colors.greyscale4};
    white-space: nowrap;
  }
  .since span {
    font-size: ${({ theme }) => theme.size.small};
    color: ${({ theme }) => theme.colors.greyscale5};
  }
`;
