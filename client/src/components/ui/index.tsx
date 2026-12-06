import React from "react";
import styled, { css } from "styled-components";
import NextLink from "next/link";

/* ---------- layout ---------- */

export const PageHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
`;

export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.family.primary};
  font-size: 40px;
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.greyscale1};
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    font-size: 28px;
  }
`;

export const Subtitle = styled.p`
  margin-top: 6px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale5};
`;

/** Responsive grid: `columns` is used from the tablet breakpoint up. */
export const Grid = styled.div<{ $columns?: string }>`
  display: grid;
  gap: 20px;
  grid-template-columns: ${({ $columns }) => $columns ?? "1fr 1fr"};
  align-items: start;
  @media (max-width: ${({ theme }) => theme.breakpoint.tablet}) {
    grid-template-columns: 1fr;
  }
`;

export const Card = styled.section`
  min-width: 0;
  border-radius: 24px;
  background-color: ${({ theme }) => theme.colors.bg2};
  padding: 24px;
  animation: cardIn 0.5s cubic-bezier(0.355, 0, 0.325, 1) both;
  @keyframes cardIn {
    from {
      transform: translateY(-10px);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    padding: 18px;
    border-radius: 18px;
  }
`;

const CardHeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

export const CardTitle = styled.h2`
  font-family: ${({ theme }) => theme.family.primary};
  font-size: 22px;
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.secondary1};
`;

export const CardHeader: React.FC<{
  title: string;
  children?: React.ReactNode;
}> = ({ title, children }) => (
  <CardHeaderRow>
    <CardTitle>{title}</CardTitle>
    {children}
  </CardHeaderRow>
);

/* ---------- buttons ---------- */

type Variant = "primary" | "ghost" | "danger";

const buttonStyle = css<{ $variant?: Variant; $small?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: ${({ $small }) => ($small ? "32px" : "40px")};
  padding: 0 ${({ $small }) => ($small ? "14px" : "22px")};
  border-radius: 20px;
  border: 1px solid transparent;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ $small, theme }) => ($small ? theme.size.medium : theme.size.big)};
  font-weight: ${({ theme }) => theme.weight.medium};
  color: ${({ theme }) => theme.colors.greyscale1};
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.2s ease-out,
    border-color 0.2s ease-out,
    opacity 0.2s;
  ${({ $variant, theme }) => {
    switch ($variant) {
      case "ghost":
        return css`
          background: transparent;
          border-color: rgba(255, 255, 255, 0.18);
          &:hover {
            border-color: ${theme.colors.primary1};
          }
        `;
      case "danger":
        return css`
          background: transparent;
          border-color: ${theme.colors.status3};
          color: ${theme.colors.status3};
          &:hover {
            background: rgba(242, 77, 77, 0.12);
          }
        `;
      default:
        return css`
          background-color: ${theme.colors.primary1};
          &:hover {
            background-color: ${theme.colors.secondary1};
          }
        `;
    }
  }}
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.secondary1};
    outline-offset: 2px;
  }
`;

export const Button = styled.button<{ $variant?: Variant; $small?: boolean }>`
  ${buttonStyle}
`;

export const ButtonLink = styled(NextLink)<{
  $variant?: Variant;
  $small?: boolean;
}>`
  ${buttonStyle}
`;

/* ---------- tables ---------- */

export const TableWrapper = styled.div<{ $maxHeight?: string }>`
  width: 100%;
  overflow-x: auto;
  ${({ $maxHeight }) =>
    $maxHeight &&
    css`
      max-height: ${$maxHeight};
      overflow-y: auto;
    `}
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  th {
    position: sticky;
    top: 0;
    background: ${({ theme }) => theme.colors.bg2};
    padding: 0 12px 12px 0;
    text-align: left;
    font-family: ${({ theme }) => theme.family.primary};
    font-weight: ${({ theme }) => theme.weight.bold};
    color: ${({ theme }) => theme.colors.greyscale1};
    white-space: nowrap;
  }
  td {
    padding: 12px 12px 12px 0;
    border-top: 1px solid rgba(250, 250, 250, 0.08);
    color: ${({ theme }) => theme.colors.greyscale4};
    vertical-align: middle;
  }
  td.muted {
    color: ${({ theme }) => theme.colors.greyscale5};
  }
  td.nowrap {
    white-space: nowrap;
  }
  td.num,
  th.num {
    text-align: right;
    white-space: nowrap;
  }
  tr[data-href] {
    cursor: pointer;
  }
  tr[data-href]:hover td {
    background: rgba(26, 114, 248, 0.08);
  }
  a {
    color: ${({ theme }) => theme.colors.primary1};
  }
  a:hover {
    text-decoration: underline;
  }
`;

/* ---------- status ---------- */

const statusColors: Record<string, string> = {
  paid: "#41EFA6",
  accepted: "#41EFA6",
  pending: "#F88351",
  sent: "#6FA8FF",
  draft: "#838383",
  canceled: "#F24D4D",
  declined: "#F24D4D",
};

const StatusSpan = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: ${({ $color }) => $color};
  white-space: nowrap;
  text-transform: capitalize;
  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${({ $color }) => $color};
  }
`;

export const Status: React.FC<{ status: string }> = ({ status }) => (
  <StatusSpan $color={statusColors[status] ?? "#D2D2D2"}>{status}</StatusSpan>
);

/* ---------- feedback ---------- */

const Box = styled.div<{ $tone: "info" | "error" | "success" }>`
  padding: 14px 16px;
  border-radius: 14px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.greyscale3};
  background: ${({ $tone }) =>
    $tone === "error"
      ? "rgba(242, 77, 77, 0.14)"
      : $tone === "success"
        ? "rgba(65, 239, 166, 0.12)"
        : "rgba(26, 114, 248, 0.14)"};
  border: 1px solid
    ${({ $tone }) =>
      $tone === "error"
        ? "rgba(242, 77, 77, 0.4)"
        : $tone === "success"
          ? "rgba(65, 239, 166, 0.35)"
          : "rgba(26, 114, 248, 0.4)"};
`;

export const Alert: React.FC<{
  tone?: "info" | "error" | "success";
  children: React.ReactNode;
}> = ({ tone = "info", children }) => (
  <Box $tone={tone} role={tone === "error" ? "alert" : "status"}>
    {children}
  </Box>
);

const Muted = styled.p`
  padding: 24px 0;
  text-align: center;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale5};
`;

export const Empty: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <Muted>{children}</Muted>;

const Shimmer = styled.div`
  height: 14px;
  margin: 14px 0;
  border-radius: 7px;
  background: linear-gradient(90deg, #303148, #3a3b55, #303148);
  background-size: 200% 100%;
  animation: loading 1.4s ease-in-out infinite;
`;

export const Loading: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => (
      <Shimmer key={i} style={{ width: `${90 - i * 12}%` }} />
    ))}
  </div>
);

/** Renders loading / error / empty states, or the children. */
export const AsyncBlock: React.FC<{
  loading: boolean;
  error: string | null;
  empty?: boolean;
  emptyText?: string;
  children: React.ReactNode;
}> = ({ loading, error, empty, emptyText = "Nothing here yet.", children }) => {
  if (loading) return <Loading />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (empty) return <Empty>{emptyText}</Empty>;
  return <>{children}</>;
};

/* ---------- forms ---------- */

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    grid-template-columns: 1fr;
  }
`;

const FieldWrap = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ theme }) => theme.size.medium};
  font-weight: ${({ theme }) => theme.weight.medium};
  color: ${({ theme }) => theme.colors.greyscale3};
`;

const FieldError = styled.span`
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.small};
  font-weight: ${({ theme }) => theme.weight.regular};
  color: ${({ theme }) => theme.colors.error};
`;

export const Field: React.FC<{
  label: string;
  error?: string;
  children: React.ReactNode;
}> = ({ label, error, children }) => (
  <FieldWrap>
    {label}
    {children}
    {error && <FieldError>{error}</FieldError>}
  </FieldWrap>
);

const control = css`
  width: 100%;
  min-width: 0;
  height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background-color: ${({ theme }) => theme.colors.bg1};
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale2};
  outline: none;
  transition: border-color 0.2s;
  &::placeholder {
    color: ${({ theme }) => theme.colors.greyscale5};
  }
  &:focus {
    border-color: ${({ theme }) => theme.colors.primary1};
  }
  &[aria-invalid="true"] {
    border-color: ${({ theme }) => theme.colors.error};
  }
`;

export const Input = styled.input`
  ${control}
`;

export const Select = styled.select`
  ${control}
`;

export const Textarea = styled.textarea`
  ${control}
  height: auto;
  min-height: 110px;
  padding: 12px 14px;
  resize: vertical;
`;

export const Segmented = styled.div`
  display: inline-flex;
  padding: 4px;
  gap: 4px;
  border-radius: 22px;
  background: ${({ theme }) => theme.colors.bg1};
  label {
    position: relative;
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  span {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 18px;
    font-family: ${({ theme }) => theme.family.primary};
    font-size: ${({ theme }) => theme.size.medium};
    color: ${({ theme }) => theme.colors.greyscale4};
    cursor: pointer;
  }
  input:checked + span {
    background: ${({ theme }) => theme.colors.primary1};
    color: ${({ theme }) => theme.colors.greyscale1};
  }
  input:focus-visible + span {
    outline: 2px solid ${({ theme }) => theme.colors.secondary1};
  }
`;

/* ---------- misc ---------- */

export const Avatar = styled.span<{ $size?: number }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $size = 40 }) => $size}px;
  height: ${({ $size = 40 }) => $size}px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1a72f8, #3b53aa);
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ $size = 40 }) => Math.round($size * 0.36)}px;
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.greyscale1};
`;

export const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 20px;
  @media (max-width: ${({ theme }) => theme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const StatCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StatValue = styled.span`
  font-family: ${({ theme }) => theme.family.primary};
  font-size: 30px;
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.greyscale1};
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    font-size: 22px;
  }
`;

const StatLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale5};
  i {
    font-size: 18px;
    color: ${({ theme }) => theme.colors.secondary1};
  }
`;

export const Stat: React.FC<{ icon: string; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <StatCard>
    <StatLabel>
      <i className={icon} aria-hidden="true" />
      {label}
    </StatLabel>
    <StatValue>{value}</StatValue>
  </StatCard>
);

/** Card spanning several grid columns / rows on wide screens only. */
export const SpanCard = styled(Card)<{ $cols?: number; $rows?: number }>`
  grid-column: ${({ $cols }) => ($cols ? `span ${$cols}` : "auto")};
  grid-row: ${({ $rows }) => ($rows ? `span ${$rows}` : "auto")};
  @media (max-width: ${({ theme }) => theme.breakpoint.tablet}) {
    grid-column: auto;
    grid-row: auto;
  }
`;
