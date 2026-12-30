import { read, visible } from "../../../lib/read.js";
import { storySummary } from "../../../lib/schemas.js";

export function GET() {
  return read("stories", visible, storySummary);
}
