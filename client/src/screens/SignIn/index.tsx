import React, { useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/router";
import styled from "styled-components";
import AuthShell, { SwitchLink } from "@components/AuthShell";
import { Alert, Button, Field, Form, Input } from "@components/ui";
import { useAuth } from "@context/AuthContext";
import { errorMessage } from "@services/api";
import useDemo from "@hooks/useDemo";

export const DEMO_ACCOUNTS = [
  { label: "Sales demo", email: "demo@example.com" },
  { label: "Customer demo", email: "customer@example.com" },
];
export const DEMO_PASSWORD = "demo-password";

const SignIn: React.FC = () => {
  const { login } = useAuth();
  const router = useRouter();
  const demo = useDemo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Sign in" heading="Welcome back">
      <Form onSubmit={submit}>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Email address">
          <Input
            type="email"
            name="email"
            autoComplete="username"
            placeholder="johndoe@prospekt.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label="Password">
          <Input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <Button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Login"}
        </Button>
      </Form>
      {demo && (
        <DemoBox>
          <Alert>
            Demo mode: use one of the demo accounts (password{" "}
            <code>{DEMO_PASSWORD}</code>). The data is reset every night and no
            e-mail is ever sent.
          </Alert>
          <DemoButtons>
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.email}
                type="button"
                $variant="ghost"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(DEMO_PASSWORD);
                }}
              >
                {account.label}
              </Button>
            ))}
          </DemoButtons>
        </DemoBox>
      )}
      <SwitchLink>
        No account yet? <NextLink href="/signup">Create one</NextLink>
      </SwitchLink>
    </AuthShell>
  );
};

const DemoBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 28px;
  code {
    font-family: monospace;
    color: ${({ theme }) => theme.colors.greyscale1};
  }
`;

const DemoButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`;

export default SignIn;
