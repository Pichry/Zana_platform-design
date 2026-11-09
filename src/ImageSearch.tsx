import { useEffect, useRef, useState } from "react";
import { Icon } from "./App";
import { searchGroceryImages, useDebouncedValue, type ImageResult } from "./imageSearchApi";

export type SelectedImage = {
  url: string;
  source: ImageResult["source"] | "Uploaded" | "Current photo";
  attribution?: string;
};

function Skeleton() {
  return (
    <div className="image-grid">
      {[1, 2, 3, 4].map((i) => (
        <div className="image-skeleton" key={i} />
      ))}
    </div>
  );
}

export function ImageSearch({
  query,
  selected,
  onChange,
}: {
  query: string;
  selected: SelectedImage | null;
  onChange: (image: SelectedImage | null) => void;
}) {
  const debouncedQuery = useDebouncedValue(query.trim(), 400);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [results, setResults] = useState<ImageResult[]>([]);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (selected) {
      setSearching(false);
      return;
    }
    if (debouncedQuery.length < 2) {
      setStatus("idle");
      setResults([]);
      return;
    }
    const id = ++requestId.current;
    setStatus("loading");
    searchGroceryImages(debouncedQuery)
      .then((found) => {
        if (requestId.current !== id) return;
        setResults(found);
        setStatus("done");
      })
      .catch(() => {
        if (requestId.current !== id) return;
        setResults([]);
        setStatus("error");
      });
  }, [debouncedQuery, selected]);

  if (selected) {
    return (
      <div className="image-selected">
        <img src={selected.url} alt="Selected product" />
        <div className="image-selected-info">
          <b>Image selected</b>
          <small>{selected.attribution ?? selected.source}</small>
        </div>
        <button
          type="button"
          className="text-action"
          onClick={() => {
            onChange(null);
            setSearching(true);
          }}
        >
          Change
        </button>
        <button
          type="button"
          className="image-remove"
          onClick={() => onChange(null)}
          aria-label="Remove image"
        >
          <Icon name="plus" size={12} />
        </button>
      </div>
    );
  }

  const showSearch = searching || debouncedQuery.length >= 2;

  return (
    <div className="image-search">
      {showSearch && (
        <>
          <div className="image-search-head">
            <span>Choose a product image</span>
            <p>Select the image that best matches what you need.</p>
          </div>
          {status === "loading" && <Skeleton />}
          {status === "error" && (
            <p className="image-search-note">
              Couldn’t load image suggestions right now — you can still add this item, or upload
              your own photo below.
            </p>
          )}
          {status === "done" && results.length === 0 && (
            <p className="image-search-note">
              No matching images found. Try a different spelling, or upload your own photo below.
            </p>
          )}
          {status === "done" && results.length > 0 && (
            <>
              <div className="image-grid">
                {results.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    className={`image-card ${pendingId === r.id ? "active" : ""}`}
                    onClick={() => setPendingId(r.id)}
                  >
                    <img src={r.thumbUrl} alt={r.label} loading="lazy" />
                    {pendingId === r.id && (
                      <span className="image-check">
                        <Icon name="check" size={13} />
                      </span>
                    )}
                    <small>{r.source}</small>
                  </button>
                ))}
              </div>
              {pendingId && (
                <button
                  type="button"
                  className="primary-button image-use-btn"
                  onClick={() => {
                    const img = results.find((r) => r.id === pendingId);
                    if (img) {
                      onChange({ url: img.url, source: img.source, attribution: img.attribution });
                      setPendingId(null);
                      setSearching(false);
                    }
                  }}
                >
                  Use this image <Icon name="check" size={16} />
                </button>
              )}
            </>
          )}
        </>
      )}
      <button
        type="button"
        className="upload"
        onClick={() => fileInputRef.current?.click()}
      >
        <Icon name="image" />
        <span>
          <b>Upload your own photo</b>
          <small>JPG or PNG · optional</small>
        </span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            onChange({ url: String(reader.result), source: "Uploaded" });
          };
          reader.readAsDataURL(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
