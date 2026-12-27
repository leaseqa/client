"use client";

import React from "react";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { FileText, Upload } from "lucide-react";
import { ErrorCode, type FileRejection, useDropzone } from "react-dropzone";

type AceternityFileUploadProps = {
  name: string;
  accept?: string;
  maxSizeMb?: number;
  onFilesChangeAction?: (files: File[]) => void;
};

function toInputAcceptMap(accept: string) {
  return accept.split(",").reduce<Record<string, string[]>>((result, type) => {
    const trimmed = type.trim();
    if ( !trimmed ) {
      return result;
    }
    if ( trimmed === ".docx" ) {
      result["application/vnd.openxmlformats-officedocument.wordprocessingml.document"] = [trimmed];
      return result;
    }
    // By extension too, as the server reads it: some systems give a PDF a type
    // of their own.
    result[trimmed] = trimmed === "application/pdf" ? [".pdf"] : [];
    return result;
  }, {});
}

export default function AceternityFileUpload({
                                               name,
                                               accept = "application/pdf",
                                               maxSizeMb = 8,
                                               onFilesChangeAction,
                                             }: AceternityFileUploadProps) {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [refusal, setRefusal] = useState("");
  const acceptMap = useMemo(() => toInputAcceptMap(accept), [accept]);
  const pdfOnly = accept.replace(/\s+/g, "") === "application/pdf";

  const describeRefusal = ({ file, errors }: FileRejection) =>
    errors.some(({ code }) => code === ErrorCode.FileInvalidType)
      ? `${file.name} is not a ${pdfOnly ? "PDF" : "PDF or .docx"} file.`
      : `${file.name} is larger than ${maxSizeMb} MB.`;

  // A refused file changes nothing but the message: the one already chosen
  // stays chosen.
  const handleFiles = (accepted: File[], refused: FileRejection[]) => {
    if ( accepted.length + refused.length > 1 ) {
      setRefusal("Add one file at a time.");
    } else if ( refused.length > 0 ) {
      setRefusal(describeRefusal(refused[0]));
    } else if ( accepted.length > 0 ) {
      setRefusal("");
      setActiveFile(accepted[0]);
      onFilesChangeAction?.(accepted);
    }
  };

  // The dialog goes through the same check as a drop: its filter is only a
  // suggestion, and "All files" gets past it.
  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    accept: acceptMap,
    multiple: false,
    maxSize: maxSizeMb * 1024 * 1024,
    noClick: true,
    // The button inside is the keyboard's way in; the drop area around it was
    // a second tab stop with no name that did nothing.
    noKeyboard: true,
    onDrop: handleFiles,
  });

  return (
    <div className="acet-file-upload" {...getRootProps()}>
      <input {...getInputProps({ name, className: "d-none" })}/>

      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.995 }}
        className={`acet-file-upload-surface ${isDragActive ? "is-active" : ""}`}
        onClick={open}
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
            {pdfOnly ? "PDF" : "PDF or Word"}, up to {maxSizeMb} MB
          </span>
        )}
      </motion.button>

      {refusal && <p className="acet-file-upload-error" role="alert">{refusal}</p>}
    </div>
  );
}
