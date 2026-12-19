import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

const config: QuartzConfig = {
  configuration: {
    pageTitle: "Jacobus Brouwer",
    pageTitleSuffix: " — Yacht Design & Maritime Engineering",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "en-GB",
    baseUrl: "jacobus-brouwer.github.io/Jacobus-Site",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
      theme: {
        fontOrigin: "googleFonts",
        cdnCaching: true,
        typography: {
          header: { name: "Archivo Narrow", weights: [400, 600, 700] },
          body: "Source Serif 4",
          code: "JetBrains Mono",
        },
        colors: {
          lightMode: {
            light: "#FFFFFF",
            lightgray: "#C9D5DD",
            gray: "#6B7B86",
            darkgray: "#1E2A33",
            dark: "#1B4965",
            secondary: "#1B4965",
            tertiary: "#5FA8D3",
            highlight: "rgba(27, 73, 101, 0.06)",
            textHighlight: "#BEE9E8",
          },
          darkMode: {
            light: "#FFFFFF",
            lightgray: "#C9D5DD",
            gray: "#6B7B86",
            darkgray: "#1E2A33",
            dark: "#1B4965",
            secondary: "#1B4965",
            tertiary: "#5FA8D3",
            highlight: "rgba(27, 73, 101, 0.06)",
            textHighlight: "#BEE9E8",
          },
        },
      },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlBlock: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
