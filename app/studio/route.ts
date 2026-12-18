import { NextResponse } from "next/server";
import { STUDIO_ORIGIN } from "@/sanity/dmr-client";

/**
 * /studio -> the hosted Sanity Studio, permanently.
 *
 * The Studio is hosted at <studioHost>.sanity.studio, not embedded in the
 * app, so this short local address is what gets written on handoff docs and
 * remembered by clients. 301 so browsers and crawlers cache the hop.
 */
export function GET() {
  return NextResponse.redirect(STUDIO_ORIGIN, 301);
}
