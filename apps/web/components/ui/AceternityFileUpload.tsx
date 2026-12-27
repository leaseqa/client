"use client";

import React from "react";
import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { FileText, Upload } from "lucide-react";
import { useDropzone } from "react-dropzone";

type AceternityFileUploadProps = {
  name: string;
  accept?: string;
  maxSizeMb?: number;
  onFilesChangeAction?: (files: File[]) => void;
};

function toInputAcceptMap(accept?: string) {
  if ( !accept ) {
    return undefined;
  }

  return accept.split(",").reduce<Record<string, string[]>>((result, type) => {
    const trimmed = type.trim();
    if ( !trimmed ) {
      return result;
    }
    if ( trimmed === ".docx" ) {
      result["application/vnd.openxmlformats-officedocument.wordprocessingml.document"] = [trimmed];
      return result;
    }
    result[trimmed] = [];
    return result;
  }, {});
}

export default function AceternityFileUpload({
                                               name,
                                               accept = "application/pdf",
                                               maxSizeMb = 8,
                                               onFilesChangeAction,
                                             }: AceternityFileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const acceptMap = useMemo(() => toInputAcceptMap(accept), [accept]);
  const formats =
    accept.replace(/\s+/g, "") === "application/pdf" ? "PDF" : "PDF or Word";

  const syncFiles = (nextFiles: File[]) => {
    setFiles(nextFiles);
    onFilesChangeAction?.(nextFiles);

    if ( !inputRef.current ) {
      return;
    }

    const dataTransfer = new DataTransfer();
    nextFiles.forEach((file) => dataTransfer.items.add(file));
    inputRef.current.files = dataTransfer.files;
  };

  const handleFiles = (nextFiles: File[]) => {
    syncFiles(nextFiles.slice(0, 1));
  };

  const { getRootProps, isDragActive } = useDropzone({
    accept: acceptMap,
    maxFiles: 1,
    maxSize: maxSizeMb * 1024 * 1024,
    noClick: true,
    // The button inside is the keyboard's way in; the drop area around it was
    // a second tab stop with no name that did nothing.
    noKeyboard: true,
    onDrop: handleFiles,
  });

  const activeFile = files[0];

  return (
    <div className="acet-file-upload" {...getRootProps()}>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        className="d-none"
        onChange={(event) => handleFiles(Array.from(event.target.files || []))}
      />

      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.995 }}
        className={`acet-file-upload-surface ${isDragActive ? "is-active" : ""}`}
        onClick={() => inputRef.current?.click()}
      >
        {/* One slot: what it takes, then the file it was given. */}
        <span className="acet-file-upload-icon">
          {activeFile ? <FileText size={18}/> : <Upload size={18}/>}
        </span>
        {activeFile ? (
          <span className="acet-file-upload-copy">
            <span className="acet-file-upload-title">{activeFile.name}</span>
            <span className="acet-file-upload-note">
              {(activeFile.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </span>
        ) : (
          <span className="acet-file-upload-title">
            <span className="visually-hidden">Choose a lease file:</span>{" "}
            {formats}, up to {maxSizeMb} MB
          </span>
        )}
      </motion.button>
    </div>
  );
}
