import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import { defineMain } from "@storybook/nextjs-vite/node";
import type { PresetValue, TagsOptions } from "storybook/internal/types";

process.env.STORYBOOK = "true";

const tags: PresetValue<TagsOptions | undefined> = {
  "test-only": {
    hideFromAutodocs: true,
    hideFromSidebar: false
  }
};

export default defineMain({
  addons: [
    "@storybook/addon-a11y",
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-docs",
    "@storybook-community/storybook-dark-mode",
    "storybook-addon-tag-badges"
  ],
  features: {
    experimentalTestSyntax: true
  },
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  stories: ["../**/*.mdx", "../**/*.stories.@(js|jsx|ts|tsx)"],
  tags,
  viteFinal: async (config) => {
    const { mergeConfig } = await import("vite");

    return mergeConfig(config, {
      resolve: {
        alias: [
          {
            find: "@clerk/nextjs/server",
            replacement: path.resolve(__dirname, "../__mocks__/@clerk/nextjs/server.ts")
          },
          {
            find: "@clerk/nextjs",
            replacement: path.resolve(__dirname, "../__mocks__/@clerk/nextjs/index.tsx")
          },
          {
            find: "next/image",
            replacement: path.resolve(__dirname, "../__mocks__/next/image.tsx")
          },
          {
            find: "~/features/crm/server/services/clients.service",
            replacement: path.resolve(__dirname, "../__mocks__/features/crm/server/services/clients.service.ts")
          },
          {
            find: "~/features/crm/server/actions/delete-client.action",
            replacement: path.resolve(__dirname, "../__mocks__/features/crm/server/actions/delete-client.action.ts")
          },
          {
            find: "~/features/contractor/server/services/company-profile.service",
            replacement: path.resolve(
              __dirname,
              "../__mocks__/features/contractor/server/services/company-profile.service.ts"
            )
          },
          {
            find: "~/features/contractor/server/actions/company/update-company-profile.action",
            replacement: path.resolve(
              __dirname,
              "../__mocks__/features/contractor/server/actions/company/update-company-profile.action.ts"
            )
          },
          {
            find: "~/features/projects/server/actions/update-project-step.action",
            replacement: path.resolve(
              __dirname,
              "../__mocks__/features/projects/server/actions/update-project-step.action.ts"
            )
          }
        ],
        tsconfigPaths: true
      }
    });
  }
});
