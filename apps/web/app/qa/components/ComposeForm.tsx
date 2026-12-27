"use client";

import React from "react";
import dynamic from "next/dynamic";

import { ComposeState } from "../constants";
import { Folder } from "../types";
import { X } from "lucide-react";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const TITLE_MAX = 100;
// The count says nothing until the limit is close enough to matter.
const TITLE_COUNT_FROM = 80;

type ComposeFormProps = {
  composeState: ComposeState;
  folders: Folder[];
  posting: boolean;
  postError: string;
  onUpdateAction: (updates: Partial<ComposeState>) => void;
  onSubmitAction: () => void;
  onCancelAction: () => void;
};

export default function ComposeForm({
                                      composeState,
                                      folders,
                                      posting,
                                      postError,
                                      onUpdateAction,
                                      onSubmitAction,
                                      onCancelAction,
                                    }: ComposeFormProps) {
  const handleAddFolder = (value: string) => {
    if ( !value || composeState.folders.includes(value) ) {
      return;
    }
    onUpdateAction({ folders: [...composeState.folders, value] });
  };

  const handleRemoveFolder = (folder: string) => {
    onUpdateAction({ folders: composeState.folders.filter((currentFolder) => currentFolder !== folder) });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    onUpdateAction({ files });
  };

  const getFolderLabel = (name: string) => {
    const folder = folders.find((currentFolder) => currentFolder.name === name);
    return folder?.displayName || name;
  };

  return (
    <div className="compose-form">
      <div className="compose-form-layout">
        <div className="compose-form-pair">
          <div className="compose-form-group">
            <label className="compose-form-label" htmlFor="compose-topics">Topics</label>
            <select
              id="compose-topics"
              className="compose-form-select"
              value=""
              onChange={(event) => handleAddFolder(event.target.value)}
            >
              <option value="">Choose…</option>
              {folders.map((folder) => (
                <option key={folder.name} value={folder.name}>
                  {folder.displayName}
                </option>
              ))}
            </select>
            {composeState.folders.length > 0 && (
              <div className="compose-form-tags">
                {composeState.folders.map((folder) => (
                  <span key={folder} className="compose-form-tag">
                    {getFolderLabel(folder)}
                    <button
                      type="button"
                      aria-label={`Remove ${getFolderLabel(folder)}`}
                      onClick={() => handleRemoveFolder(folder)}
                    >
                      <X size={10}/>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="compose-form-group" role="radiogroup" aria-labelledby="compose-urgency">
            <span id="compose-urgency" className="compose-form-label">Urgency</span>
            <div className="compose-form-options">
              {(["low", "medium", "high"] as const).map((level) => (
                <label key={level} className={`compose-form-radio urgency-${level}`}>
                  <input
                    type="radio"
                    name="urgency"
                    checked={composeState.urgency === level}
                    onChange={() => onUpdateAction({ urgency: level })}
                  />
                  <span>{level.charAt(0).toUpperCase() + level.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="compose-form-group">
          <label className="compose-form-label" htmlFor="compose-title">
            Title
            {composeState.summary.length >= TITLE_COUNT_FROM && (
              <span className="compose-form-count">
                {composeState.summary.length}/{TITLE_MAX}
              </span>
            )}
          </label>
          <input
            id="compose-title"
            type="text"
            className="compose-form-input"
            placeholder="Is this deposit clause normal?"
            value={composeState.summary}
            onChange={(event) => onUpdateAction({ summary: event.target.value.slice(0, TITLE_MAX) })}
            maxLength={TITLE_MAX}
          />
        </div>

        <div className="compose-form-group">
          <label className="compose-form-label">Details</label>
          <div className="compose-form-editor">
            <ReactQuill
              theme="snow"
              placeholder="Include the clause and any dates"
              value={composeState.details}
              onChange={(value) => onUpdateAction({ details: value })}
            />
          </div>
        </div>

        <div className="compose-form-group">
          <label className="compose-form-label" htmlFor="compose-attachments">Attachments</label>
          <input
            id="compose-attachments"
            type="file"
            className="compose-form-file"
            multiple
            onChange={handleFileChange}
          />
        </div>

        {postError && (
          <div className="compose-form-error">{postError}</div>
        )}
      </div>

      <div className="compose-form-footer">
        <button
          type="button"
          className="compose-form-btn secondary"
          onClick={onCancelAction}
          disabled={posting}
        >
          Cancel
        </button>
        <label className="compose-form-checkbox">
          <input
            type="checkbox"
            checked={composeState.isAnonymous}
            onChange={(event) => onUpdateAction({ isAnonymous: event.target.checked })}
          />
          <span>Post anonymously</span>
        </label>
        <button
          type="button"
          className="compose-form-btn primary"
          onClick={onSubmitAction}
          disabled={posting}
        >
          {posting ? "Posting…" : "Post"}
        </button>
      </div>
    </div>
  );
}
