import { useRef, useState } from "react";
import { Camera, Trash2, Upload, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProfilePhotoField() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");

  function choosePhoto(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhoto(reader.result);
    };
    reader.onerror = () => setError("Could not open this photo. Please try another image.");
    reader.readAsDataURL(file);
  }

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">Photo <span className="font-normal text-muted-foreground">(optional)</span></legend>
      <div className="flex items-center gap-5">
        <div className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted">
          {photo ? <img src={photo} alt="Your profile photo preview" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-muted-foreground" aria-hidden="true" />}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <input ref={inputRef} type="file" accept="image/*" aria-label="Profile photo" className="sr-only" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = ""; }} />
          <Button type="button" variant="outline" className="min-h-11" onClick={() => inputRef.current?.click()}>
            {photo ? <Camera /> : <Upload />} {photo ? "Change photo" : "Add photo"}
          </Button>
          {photo && <Button type="button" variant="ghost" size="icon" className="h-11 w-11" aria-label="Remove photo" title="Remove photo" onClick={() => { setPhoto(null); setError(""); }}><Trash2 /></Button>}
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}