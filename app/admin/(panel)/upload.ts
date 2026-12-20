const LIMIT = 3.5 * 1024 * 1024;

/** Sends a picture to the server and returns its address. Large ones are made smaller first. */
export async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file.size > LIMIT ? await shrink(file) : file, file.name);
  const response = await fetch("/admin/upload", { method: "POST", body });
  const result = (await response.json().catch(() => ({}))) as { src?: string; error?: string };
  if (!response.ok || !result.src) throw new Error(result.error ?? "The picture could not be uploaded. Please try again.");
  return result.src;
}

async function shrink(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("This file could not be read as a picture. Use PNG, JPG or WebP.");
  });
  for (const width of [2000, 1440, 1000]) {
    const scale = Math.min(1, width / picture.width, 14_000 / picture.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
    if (blob && blob.size <= LIMIT) return blob;
  }
  throw new Error("This picture is too large. Use one under 4 MB.");
}
