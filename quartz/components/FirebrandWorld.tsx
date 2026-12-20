import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, pathToRoot } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { Stack, cardsFromPages } from "./cards"
// @ts-ignore
import script from "./scripts/firebrand.inline"

// The Firebrand Instruments page (front matter `world: firebrand`) is a
// circuit board. A Pico drives an SPI LCD, talks RS485 through a transceiver
// and reads I2C sensors: a wind sensor and a log are plugged in by cable. Three keys
// page the LCD between the page's text and the wind, and switch the
// backlight. The board can be turned over to show its bottom layer. Every
// trace goes where it would on a real board. The board is drawn by
// scripts/firebrand.inline.ts to fit the window; the LCD, the keys and the
// projects stack are ordinary HTML laid over it.
export default (() => {
  const FirebrandWorld: QuartzComponent = ({ fileData, allFiles, tree }: QuartzComponentProps) => {
    if ((fileData.frontmatter as any)?.world !== "firebrand") return null
    const current = fileData.slug as FullSlug
    const root = pathToRoot(current)
    const about = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
    const title = String(fileData.frontmatter?.title ?? "Firebrand Instruments")
    return (
      <div class="jb-world fb">
        <h1 class="fb-sr">{title}</h1>
        <div class="fb-flip">
          <div class="fb-face fb-front">
            <svg class="fb-board" aria-hidden="true"></svg>
            <div class="fb-lcd" aria-live="polite">
              <div class="fb-page" data-page="about">
                {about}
              </div>
              <div class="fb-page fb-wind" data-page="wind" hidden>
                <div class="fb-w-head">
                  <span>Wind</span>
                  <span class="fb-w-sim">simulated</span>
                </div>
                <div class="fb-w-main">
                  <div class="fb-w-nums">
                    <div class="fb-w-label">TWS</div>
                    <div class="fb-w-big">
                      <span data-w="tws">14.0</span>
                      <small> kn</small>
                    </div>
                    <div class="fb-w-label">TWA</div>
                    <div class="fb-w-big">
                      <span data-w="twa">42</span>
                      <small>
                        ° <span data-w="side">stbd</span>
                      </small>
                    </div>
                  </div>
                  <svg class="fb-w-dial" viewBox="-50 -50 100 100" aria-hidden="true">
                    <circle r="44" fill="none" stroke="currentColor" stroke-width="1.6" />
                    <g class="fb-w-ticks" stroke="currentColor" stroke-width="1.4"></g>
                    <path
                      d="M0 -24 C8 -14 9 0 7 20 L-7 20 C-9 0 -8 -14 0 -24 Z"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                    />
                    <g data-w="arrow">
                      <line y1="-42" y2="-27" stroke="currentColor" stroke-width="2.4" />
                      <path d="M0 -17 L-5.5 -28 L5.5 -28 Z" fill="currentColor" />
                    </g>
                  </svg>
                </div>
                <div class="fb-w-foot">
                  AWS <b data-w="aws">0</b> kn&nbsp;&nbsp; AWA <b data-w="awa">0</b>°&nbsp;&nbsp; BSP{" "}
                  <b data-w="bsp">0</b> kn
                </div>
              </div>
            </div>
            <div class="fb-keys" role="group" aria-label="LCD keys">
              <button type="button" class="fb-key" data-key="about" aria-label="Show the about page">
                About
              </button>
              <button type="button" class="fb-key" data-key="wind" aria-label="Show the wind">
                Wind
              </button>
              <button
                type="button"
                class="fb-key"
                data-key="light"
                aria-label="Backlight"
                aria-pressed="true"
              >
                Light
              </button>
            </div>
          </div>
          <div class="fb-face fb-back">
            <svg class="fb-board-back" aria-hidden="true"></svg>
          </div>
        </div>
        <button type="button" class="fb-turn" aria-pressed="false">
          Turn the board over
        </button>
        <div class="fb-projects jb-box">
          <Stack id="projects" name="Projects" cards={cardsFromPages(allFiles, current, "projects")} root={root} />
        </div>
      </div>
    )
  }
  FirebrandWorld.afterDOMLoaded = script
  return FirebrandWorld
}) satisfies QuartzComponentConstructor
