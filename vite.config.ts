import { useRef, useState } from "react";

export function reorder<T>(arr: T[], from: number, to: number): T[] {
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

/**
 * Lightweight HTML5 drag-and-drop reordering hook.
 * Usage:
 *   const { dragProps, overIndex } = useReorder((from, to) => ...);
 *   <div {...dragProps(i)} className={overIndex === i ? "..." : ""}>
 */
export function useReorder(onReorder: (from: number, to: number) => void) {
  const dragIndex = useRef<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const dragProps = (index: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      dragIndex.current = index;
      e.dataTransfer.effectAllowed = "move";
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      if (overIndex !== index) setOverIndex(index);
    },
    onDragLeave: () => {
      setOverIndex((o) => (o === index ? null : o));
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      const from = dragIndex.current;
      if (from !== null && from !== index) onReorder(from, index);
      dragIndex.current = null;
      setOverIndex(null);
    },
    onDragEnd: () => {
      dragIndex.current = null;
      setOverIndex(null);
    },
  });

  return { dragProps, overIndex };
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
