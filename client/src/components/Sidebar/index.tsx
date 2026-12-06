import React, { useState } from "react";
import { useRouter } from "next/router";
import NextLink from "next/link";
import Image from "next/image";
import styled from "styled-components";
import Logo from "/public/static/images/logo/logo.png";
import icn1 from "/public/static/images/icon/icn-1.svg";
import icn2 from "/public/static/images/icon/icn-2.svg";
import icn3 from "/public/static/images/icon/icn-3.svg";
import icn4 from "/public/static/images/icon/icn-4.svg";
import icn5 from "/public/static/images/icon/icn-5.svg";
import icn6 from "/public/static/images/icon/icn-6.svg";
import icn7 from "/public/static/images/icon/icn-7.svg";
import logoutIcon from "/public/static/images/icon/logout.svg";
import { useAuth } from "@context/AuthContext";
import { Avatar } from "@components/ui";
import { initials } from "@utils/format";
import type { UserType } from "@typeDefs/api";

interface NavItem {
  href: string;
  label: string;
  icon: typeof icn1;
  roles: UserType[];
}

export const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: icn1,
    roles: ["sales", "customer"],
  },
  { href: "/add-user", label: "Add user", icon: icn2, roles: ["sales"] },
  { href: "/users", label: "Users", icon: icn3, roles: ["sales"] },
  {
    href: "/history",
    label: "History",
    icon: icn4,
    roles: ["sales", "customer"],
  },
  {
    href: "/quotes",
    label: "Quotes",
    icon: icn5,
    roles: ["sales", "customer"],
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: icn6,
    roles: ["sales", "customer"],
  },
  { href: "/notes", label: "Notes", icon: icn7, roles: ["sales"] },
];

const Sidebar: React.FC = () => {
  const router = useRouter();
  const { pathname } = router;
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const items = NAV.filter((item) => user && item.roles.includes(user.type));
  const isActive = (href: string) =>
    pathname === href || (href === "/quotes" && pathname === "/quote");

  return (
    <Container>
      <TopBar>
        <NextLink href="/dashboard" aria-label="Prospekt dashboard">
          <LogoImage src={Logo} alt="Prospekt" width={140} priority />
        </NextLink>
        <MenuButton
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <i className={open ? "ri-close-line" : "ri-menu-line"} />
        </MenuButton>
      </TopBar>
      <Drawer data-open={open}>
        <Nav>
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              data-active={isActive(item.href)}
              onClick={() => setOpen(false)}
            >
              <Image src={item.icon} alt="" width={22} height={22} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </Nav>
        {user && (
          <Account>
            <Who>
              <Avatar $size={36}>{initials(user.name)}</Avatar>
              <div>
                <Name>{user.name}</Name>
                <Role>{user.type === "sales" ? "Sales" : "Customer"}</Role>
              </div>
            </Who>
            <Logout
              type="button"
              onClick={async () => {
                await logout();
                router.push("/signin");
              }}
            >
              <Image src={logoutIcon} alt="" width={22} height={22} />
              Logout
            </Logout>
          </Account>
        )}
      </Drawer>
    </Container>
  );
};

const Container = styled.aside`
  position: fixed;
  z-index: 10;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  width: 245px;
  height: 100vh;
  padding: 32px 28px;
  border-top-right-radius: 24px;
  border-bottom-right-radius: 24px;
  background-color: ${({ theme }) => theme.colors.primary1};
  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    padding: 14px 20px;
    border-radius: 0 0 20px 20px;
  }
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  a {
    display: flex;
  }
`;

const LogoImage = styled(Image)`
  height: auto;
`;

const MenuButton = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  @media (max-width: 900px) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
`;

const Drawer = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  margin-top: 48px;
  @media (max-width: 900px) {
    display: none;
    margin-top: 16px;
    gap: 24px;
    &[data-open="true"] {
      display: flex;
    }
  }
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const NavLink = styled(NextLink)`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 11px 12px;
  border-radius: 12px;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ theme }) => theme.size.big};
  font-weight: ${({ theme }) => theme.weight.medium};
  color: ${({ theme }) => theme.colors.greyscale1};
  opacity: 0.6;
  &:hover {
    opacity: 1;
  }
  &[data-active="true"] {
    opacity: 1;
    background: rgba(255, 255, 255, 0.16);
  }
`;

const Account = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
`;

const Who = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  ${Avatar} {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const Name = styled.p`
  overflow: hidden;
  max-width: 140px;
  font-family: ${({ theme }) => theme.family.primary};
  font-weight: ${({ theme }) => theme.weight.bold};
  color: ${({ theme }) => theme.colors.greyscale1};
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const Role = styled.p`
  margin-top: 2px;
  font-family: ${({ theme }) => theme.family.secondary};
  font-size: ${({ theme }) => theme.size.small};
  color: rgba(255, 255, 255, 0.7);
`;

const Logout = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 16px;
  padding: 0 12px;
  border: none;
  background: none;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ theme }) => theme.size.big};
  color: ${({ theme }) => theme.colors.greyscale1};
  cursor: pointer;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;

export default Sidebar;
