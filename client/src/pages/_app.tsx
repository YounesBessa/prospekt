import { AppProps } from "next/app";

import GlobalStyle from "@components/Layout/GlobalStyle";
import Head from "@components/Head";

import "remixicon/fonts/remixicon.css";
import isPropValid from "@emotion/is-prop-valid";
import {
  ShouldForwardProp,
  StyleSheetManager,
  ThemeProvider,
} from "styled-components";
import main from "@services/themes/main";

// styled-components v6 no longer filters props before passing them to the DOM.
// Restore the v5 behaviour: only forward valid HTML attributes to DOM elements,
// and forward everything to custom React components.
const shouldForwardProp: ShouldForwardProp<"web"> = (propName, target) =>
  typeof target === "string" ? isPropValid(propName) : true;

const App = ({ Component, pageProps }: AppProps): React.JSX.Element => {
  return (
    <StyleSheetManager shouldForwardProp={shouldForwardProp}>
      <ThemeProvider theme={main}>
        <Head
          description={
            "Prospekt is a CRM dashboard to manage customers, quotes, invoices and notes."
          }
        />
        <GlobalStyle />
        <Component {...pageProps} />
      </ThemeProvider>
    </StyleSheetManager>
  );
};

export default App;
