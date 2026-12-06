import React from "react";
import Image from "next/image";
import NextLink from "next/link";
import styled from "styled-components";
import Logo from "/public/static/images/logo/logo.png";
import Head from "@components/Head";

/** Two-column layout shared by the sign-in and sign-up screens. */
const AuthShell: React.FC<{
  title: string;
  heading: string;
  children: React.ReactNode;
}> = ({ title, heading, children }) => (
  <Container>
    <Head title={title} />
    <FormColumn>
      <NextLink href="/" aria-label="Prospekt home">
        <Image
          src={Logo}
          alt="Prospekt"
          width={150}
          style={{ height: "auto" }}
          priority
        />
      </NextLink>
      <Heading>{heading}</Heading>
      {children}
    </FormColumn>
    <Visual aria-hidden="true">
      <Bubble>
        <i className="ri-line-chart-line" />
        <strong>Prospects → customers</strong>
        <span>Quotes, invoices and every follow-up in one place.</span>
      </Bubble>
    </Visual>
  </Container>
);

const Container = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 48px;
  min-height: 100vh;
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: 24px;
  color: ${({ theme }) => theme.colors.greyscale3};
  @media (max-width: ${({ theme }) => theme.breakpoint.tablet}) {
    justify-content: center;
  }
`;

const FormColumn = styled.div`
  display: flex;
  flex-direction: column;
  width: 400px;
  max-width: 100%;
  padding: 24px 0;
`;

const Heading = styled.h1`
  margin: 56px 0 28px;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: 32px;
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.greyscale1};
`;

const Visual = styled.div`
  position: sticky;
  top: 24px;
  display: flex;
  align-items: flex-end;
  flex: 1;
  max-width: 692px;
  height: calc(100vh - 48px);
  padding: 40px;
  border-radius: 24px;
  background:
    radial-gradient(
      circle at 20% 20%,
      rgba(248, 103, 22, 0.55),
      transparent 45%
    ),
    radial-gradient(
      circle at 80% 70%,
      rgba(26, 114, 248, 0.9),
      transparent 55%
    ),
    ${({ theme }) => theme.colors.bg2};
  @media (max-width: ${({ theme }) => theme.breakpoint.tablet}) {
    display: none;
  }
`;

const Bubble = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 360px;
  padding: 24px;
  border-radius: 20px;
  background: rgba(20, 21, 34, 0.55);
  backdrop-filter: blur(8px);
  font-family: ${({ theme }) => theme.family.secondary};
  i {
    font-size: 28px;
    color: ${({ theme }) => theme.colors.secondary1};
  }
  strong {
    font-family: ${({ theme }) => theme.family.primary};
    font-size: 22px;
    color: ${({ theme }) => theme.colors.greyscale1};
  }
  span {
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.greyscale4};
  }
`;

export const SwitchLink = styled.p`
  margin-top: 24px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.medium};
  color: ${({ theme }) => theme.colors.greyscale5};
  a {
    color: ${({ theme }) => theme.colors.primary1};
  }
`;

export default AuthShell;
