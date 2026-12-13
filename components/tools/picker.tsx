import { Upload } from "lucide-react";
export function Picker({
  accept,
  multiple = false,
  hint,
  onPick,
}: {
  accept?: string;
  multiple?: boolean;
  hint: string;
  onPick: (files: File[]) => void;
}) {
  return (
    <label
      className="drop"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files.length) onPick(Array.from(e.dataTransfer.files));
      }}
    >
      <Upload size={32} />
      <strong>Drop {multiple ? "files" : "a file"} here</strong>
      <span className="action">Choose {multiple ? "files" : "file"}</span>
      <span className="text-sm">{hint}</span>
      <input
        className="sr-only"
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          if (e.target.files?.length) onPick(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
    </label>
  );
}
