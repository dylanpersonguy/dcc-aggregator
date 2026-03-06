import React from 'react';
import type { DocsThemeConfig } from 'nextra-theme-docs';

const config: DocsThemeConfig = {
  logo: <strong>DCC Yield Aggregator</strong>,
  project: {
    link: 'https://github.com/decentralchain/dcc-aggregator',
  },
  docsRepositoryBase: 'https://github.com/decentralchain/dcc-aggregator/tree/main/apps/docs',
  footer: {
    text: '© DCC Yield Aggregator — DecentralChain',
  },
  primaryHue: 220,
  sidebar: {
    defaultMenuCollapseLevel: 1,
  },
};

export default config;
