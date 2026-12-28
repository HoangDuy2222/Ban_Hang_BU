'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

// Dynamically load react-quill-new to prevent SSR issues
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    ['link', 'image'],
    ['clean']
  ],
};

const formats = [
  'header',
  'bold', 'italic', 'underline', 'strike',
  'list',
  'link', 'image'
];

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  return (
    <div className="rich-text-editor-container rounded-lg [&_.ql-toolbar]:rounded-t-lg [&_.ql-toolbar]:border-outline-variant! [&_.ql-toolbar]:bg-surface-container-low [&_.ql-container]:rounded-b-lg [&_.ql-container]:border-outline-variant! [&_.ql-container]:bg-surface-container-lowest [&_.ql-container]:font-sans [&_.ql-container]:text-sm [&_.ql-editor]:min-h-[200px] [&_.ql-editor]:leading-relaxed">
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
      />
    </div>
  );
}
