import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

const config: QuartzConfig = {
  configuration: {
    pageTitle: "Jacobus Brouwer",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: false,
    analytics: null,
    locale: "en-GB",
    baseUrl: "jacobusbrouwer.com",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      // Inconsolata is served from quartz/static/fonts (see custom.scss).
      fontOrigin: "local",
      cdnCaching: true,
      typography: {
        header: "Inconsolata",
        body: "Inconsolata",
        code: "Inconsolata",
      },
      // One dark scheme only: true black cells, light grey text.
      colors: {
        lightMode: {
          light: "#000000",
          lightgray: "#3d3d3d",
          gray: "#8a8a8a",
          darkgray: "#efefef",
          dark: "#efefef",
          secondary: "#efefef",
          tertiary: "#b5b5b5",
          highlight: "rgba(255, 255, 255, 0.06)",
          textHighlight: "#3d3d3d",
        },
        darkMode: {
          light: "#000000",
          lightgray: "#3d3d3d",
          gray: "#8a8a8a",
          darkgray: "#efefef",
          dark: "#efefef",
          secondary: "#efefef",
          tertiary: "#b5b5b5",
          highlight: "rgba(255, 255, 255, 0.06)",
          textHighlight: "#3d3d3d",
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
