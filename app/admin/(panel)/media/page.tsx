import { requireAdmin } from "../../../lib/auth";
import { readMedia } from "../../../lib/data";
import { PageHeading } from "../../ui";
import { MediaLibrary } from "./media-library";

export default async function MediaPage() {
  await requireAdmin();
  return (
    <div className="grid gap-2">
      <PageHeading title="Pictures" about="Pictures you upload are made smaller automatically, so the site stays fast." />
      <MediaLibrary media={await readMedia()} />
    </div>
  );
}
