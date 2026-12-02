import type { ReactNode } from 'react';

/*
 * One drawing sheet: a double border with zone references along the edges
 * (numbers across, letters down) and a sheet label in the corner, the way a
 * printed engineering drawing is framed.
 */

type SheetProps = {
  id?: string;
  number: number;
  of: number;
  title: string;
  className?: string;
  children: ReactNode;
};

const COLS = ['1', '2', '3', '4', '5', '6'];
const ROWS = ['A', 'B', 'C', 'D'];

export default function Sheet({ id, number, of, title, className = '', children }: SheetProps) {
  return (
    <section className={`sheet ${className}`} id={id} aria-label={`Sheet ${number}: ${title}`}>
      <div className="sheetZones sheetZonesTop" aria-hidden="true">{COLS.map((c) => <span key={c}>{c}</span>)}</div>
      <div className="sheetZones sheetZonesBottom" aria-hidden="true">{COLS.map((c) => <span key={c}>{c}</span>)}</div>
      <div className="sheetZones sheetZonesLeft" aria-hidden="true">{ROWS.map((r) => <span key={r}>{r}</span>)}</div>
      <div className="sheetZones sheetZonesRight" aria-hidden="true">{ROWS.map((r) => <span key={r}>{r}</span>)}</div>
      <div className="sheetInner">
        <p className="sheetLabel"><span>Sheet {number} of {of}</span><span>{title}</span></p>
        {children}
      </div>
    </section>
  );
}
