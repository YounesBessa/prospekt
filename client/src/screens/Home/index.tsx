import Image from "next/image";
import styled from "styled-components";
import Logo from "/public/static/images/logo/logo.png";
import { ButtonLink } from "@components/ui";
import { useAuth } from "@context/AuthContext";

const features = [
  { icon: "ri-user-search-line", text: "Track prospects and customers" },
  { icon: "ri-file-list-3-line", text: "Build quotes line by line" },
  { icon: "ri-bill-line", text: "Follow invoices and payments" },
  { icon: "ri-chat-history-line", text: "Log every call, e-mail and meeting" },
];

const Home: React.FC = () => {
  const { user } = useAuth();
  return (
    <Container>
      <Content>
        <ImageContainer>
          <LogoImage src={Logo} alt="Prospekt logo" priority />
        </ImageContainer>
        <Tagline>
          A small CRM for sales teams: prospects, quotes, invoices and follow-up
          notes in one dashboard.
        </Tagline>
        <Features>
          {features.map((f) => (
            <li key={f.text}>
              <i className={f.icon} aria-hidden="true" />
              {f.text}
            </li>
          ))}
        </Features>
        <Actions>
          {user ? (
            <ButtonLink href="/dashboard">Open dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink href="/signin">Sign in</ButtonLink>
              <ButtonLink href="/signup" $variant="ghost">
                Create an account
              </ButtonLink>
            </>
          )}
        </Actions>
      </Content>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 48px 20px;
  text-align: center;
  background:
    radial-gradient(
      circle at 50% 30%,
      rgba(26, 114, 248, 0.22),
      transparent 55%
    ),
    ${({ theme }) => theme.colors.bg1};
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 640px;
`;

const ImageContainer = styled.div`
  width: min(520px, 85vw);
`;

const LogoImage = styled(Image)`
  width: 100%;
  height: auto;
  animation: floating 3s ease-in-out infinite;
  @keyframes floating {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(10px);
    }
  }
`;

const Tagline = styled.p`
  margin-top: 48px;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: 20px;
  line-height: 1.5;
  text-wrap: balance;
  color: ${({ theme }) => theme.colors.greyscale3};
`;

const Features = styled.ul`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 24px;
  margin-top: 32px;
  text-align: left;
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: ${({ theme }) => theme.family.secondary};
    font-size: ${({ theme }) => theme.size.medium};
    color: ${({ theme }) => theme.colors.greyscale4};
  }
  i {
    font-size: 20px;
    color: ${({ theme }) => theme.colors.secondary1};
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.mobile}) {
    grid-template-columns: 1fr;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  margin-top: 48px;
`;

export default Home;
