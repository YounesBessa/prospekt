import { AppProps } from "next/app";

import GlobalStyle from "@components/Layout/GlobalStyle";
import Head from "@components/Head";

import "remixicon/fonts/remixicon.css";
import { ThemeProvider } from "styled-components";
import main from "@services/themes/main";

const App = ({ Component, pageProps }: AppProps): JSX.Element => {
  return (
    <ThemeProvider theme={main}>
      <Head
        description={
          "Prospekt is a CRM dashboard to manage customers, quotes, invoices and notes."
        }
      />
      <GlobalStyle />
      <Component {...pageProps} />
    </ThemeProvider>
  );
};

export default App;
