"use client";

import React from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  source?: string;
  publishedAt?: string;
  html?: string | null;
  url?: string;
};

export function NewsArticleModal({ open, onClose, title, source, publishedAt, html, url }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-[90%] max-w-4xl max-h-[85vh] overflow-auto bg-white/5 rounded p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            <div className="text-sm text-gray-300">{source} — {publishedAt ? new Date(publishedAt).toLocaleString() : ""}</div>
          </div>
          <div>
            <button className="text-sky-400" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="mt-4 prose prose-invert max-w-none">
          {html ? (
            // eslint-disable-next-line react/no-danger
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <div>
              <p>No full article cached. <a href={url} target="_blank" rel="noreferrer" className="text-sky-400">Open original</a></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
