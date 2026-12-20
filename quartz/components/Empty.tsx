import { QuartzComponent, QuartzComponentConstructor } from "./types"

// Renders nothing. Used where Quartz expects a component (the footer) but the
// frame already carries those links.
export default (() => {
  const Empty: QuartzComponent = () => null
  return Empty
}) satisfies QuartzComponentConstructor
