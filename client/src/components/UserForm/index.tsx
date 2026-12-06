import React, { useState } from "react";
import {
  Alert,
  Button,
  Field,
  Form,
  Input,
  Row,
  Segmented,
} from "@components/ui";
import { errorMessage, fieldErrors } from "@services/api";

export interface UserFormValues {
  type: "customer" | "prospect";
  kind: "individual" | "company";
  name: string;
  company: string;
  siret: string;
  vatNumber: string;
  email: string;
  tel: string;
  password: string;
}

const initial: UserFormValues = {
  type: "prospect",
  kind: "company",
  name: "",
  company: "",
  siret: "",
  vatNumber: "",
  email: "",
  tel: "",
  password: "",
};

interface Props {
  /** "signup": a visitor creates their own customer account. "admin": a salesperson adds a user. */
  mode: "signup" | "admin";
  submitLabel: string;
  onSubmit: (values: UserFormValues) => Promise<void>;
}

/** Form shared by the sign-up and "add user" screens. */
const UserForm: React.FC<Props> = ({ mode, submitLabel, onSubmit }) => {
  const [values, setValues] = useState<UserFormValues>({
    ...initial,
    type: mode === "signup" ? "customer" : "prospect",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set =
    (key: keyof UserFormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      await onSubmit(values);
      if (mode === "admin") {
        setValues({ ...initial, type: values.type, kind: values.kind });
      }
    } catch (err) {
      setError(errorMessage(err));
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };

  const needsPassword = mode === "signup" || values.type === "customer";

  return (
    <Form onSubmit={submit} noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {mode === "admin" && (
        <Field label="User type">
          <Segmented role="radiogroup">
            {(["prospect", "customer"] as const).map((type) => (
              <label key={type}>
                <input
                  type="radio"
                  name="type"
                  value={type}
                  checked={values.type === type}
                  onChange={() => setValues((v) => ({ ...v, type }))}
                />
                <span>{type === "prospect" ? "Prospect" : "Customer"}</span>
              </label>
            ))}
          </Segmented>
        </Field>
      )}
      <Field
        label={mode === "signup" ? "Who are you?" : "Individual or company"}
      >
        <Segmented role="radiogroup">
          {(["individual", "company"] as const).map((kind) => (
            <label key={kind}>
              <input
                type="radio"
                name="kind"
                value={kind}
                checked={values.kind === kind}
                onChange={() => setValues((v) => ({ ...v, kind }))}
              />
              <span>{kind === "individual" ? "Individual" : "Company"}</span>
            </label>
          ))}
        </Segmented>
      </Field>
      {values.kind === "company" && (
        <>
          <Field label="Company name" error={errors.company}>
            <Input
              value={values.company}
              onChange={set("company")}
              placeholder="Atelier Lumen"
              aria-invalid={!!errors.company}
            />
          </Field>
          <Row>
            <Field label="SIRET" error={errors.siret}>
              <Input
                value={values.siret}
                onChange={set("siret")}
                placeholder="123 568 941 00056"
                aria-invalid={!!errors.siret}
              />
            </Field>
            <Field label="VAT number" error={errors.vatNumber}>
              <Input
                value={values.vatNumber}
                onChange={set("vatNumber")}
                placeholder="FR 32 123568941"
                aria-invalid={!!errors.vatNumber}
              />
            </Field>
          </Row>
        </>
      )}
      <Field label="Full name" error={errors.name}>
        <Input
          value={values.name}
          onChange={set("name")}
          placeholder="John Doe"
          autoComplete="name"
          aria-invalid={!!errors.name}
        />
      </Field>
      <Row>
        <Field label="Email address" error={errors.email}>
          <Input
            type="email"
            value={values.email}
            onChange={set("email")}
            placeholder="johndoe@prospekt.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
          />
        </Field>
        <Field label="Phone number" error={errors.tel}>
          <Input
            type="tel"
            value={values.tel}
            onChange={set("tel")}
            placeholder="+33 6 01 02 03 04"
            autoComplete="tel"
            aria-invalid={!!errors.tel}
          />
        </Field>
      </Row>
      {needsPassword && (
        <Field
          label={
            mode === "signup"
              ? "Password"
              : "Initial password (optional, lets the customer sign in)"
          }
          error={errors.password}
        >
          <Input
            type="password"
            value={values.password}
            onChange={set("password")}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
          />
        </Field>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : submitLabel}
      </Button>
    </Form>
  );
};

export default UserForm;
