import React from 'react';

interface EditableTextProps {
  isEditing: boolean;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  className?: string;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3';
  rows?: number;
}

export function EditableText({
  isEditing,
  value,
  onChange,
  multiline = false,
  className = '',
  as: Tag = 'p',
  rows,
}: EditableTextProps) {
  if (!isEditing) {
    return <Tag className={className}>{value}</Tag>;
  }

  const editClasses = `${className} w-full rounded border border-dashed border-[#1B365D]/40 bg-white/90 px-1.5 py-0.5 text-[#18181B] focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D]/30`;

  if (multiline) {
    const computedRows = rows ?? Math.max(2, Math.min(6, Math.ceil((value?.length || 0) / 85)));
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={computedRows}
        className={`${editClasses} resize-y`}
      />
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={editClasses}
    />
  );
}
