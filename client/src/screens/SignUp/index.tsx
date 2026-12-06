import React from "react";
import NextLink from "next/link";
import { useRouter } from "next/router";
import AuthShell, { SwitchLink } from "@components/AuthShell";
import UserForm from "@components/UserForm";
import { useAuth } from "@context/AuthContext";

const SignUp: React.FC = () => {
  const { register } = useAuth();
  const router = useRouter();

  return (
    <AuthShell title="Sign up" heading="Create your customer account">
      <UserForm
        mode="signup"
        submitLabel="Register"
        onSubmit={async (values) => {
          const company = values.kind === "company";
          await register({
            kind: values.kind,
            name: values.name,
            company: company ? values.company : undefined,
            siret: company ? values.siret : undefined,
            vatNumber: company ? values.vatNumber : undefined,
            email: values.email,
            tel: values.tel,
            password: values.password,
          });
          router.push("/dashboard");
        }}
      />
      <SwitchLink>
        Already registered? <NextLink href="/signin">Sign in</NextLink>
      </SwitchLink>
    </AuthShell>
  );
};

export default SignUp;
