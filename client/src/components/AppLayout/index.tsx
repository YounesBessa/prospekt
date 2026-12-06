import React, { useEffect } from "react";
import { useRouter } from "next/router";
import styled from "styled-components";
import Sidebar from "@components/Sidebar";
import Head from "@components/Head";
import { Loading } from "@components/ui";
import { useAuth } from "@context/AuthContext";
import type { UserType } from "@typeDefs/api";

interface Props {
  title: string;
  /** Roles allowed on this page (default: any signed-in user). */
  roles?: UserType[];
  children: React.ReactNode;
}

/** Authenticated page shell: sidebar + content, redirects to /signin when needed. */
const AppLayout: React.FC<Props> = ({ title, roles, children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = !!user && (!roles || roles.includes(user.type));

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/signin");
    } else if (!allowed) {
      router.replace("/dashboard");
    }
  }, [loading, user, allowed, router]);

  return (
    <Main>
      <Head title={title} noIndex />
      {allowed ? (
        <>
          <Sidebar />
          <Content>{children}</Content>
        </>
      ) : (
        <Content>
          <Loading rows={3} />
        </Content>
      )}
    </Main>
  );
};

const Main = styled.div`
  min-height: 100vh;
`;

const Content = styled.main`
  width: 100%;
  max-width: calc(1440px + 245px);
  margin-left: 245px;
  padding: 36px 32px 48px;
  width: calc(100% - 245px);
  @media (max-width: 900px) {
    width: 100%;
    margin-left: 0;
    padding: 96px 16px 32px;
  }
`;

export default AppLayout;
