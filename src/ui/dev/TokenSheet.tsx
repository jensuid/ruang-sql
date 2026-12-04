import { useEffect, useState } from 'react';
import { Button } from '../components/button';
import { Badge } from '../components/badge';
import { Card, CardBody, CardHeader } from '../components/card';

const swatches: { name: string; token: string }[] = [
  { name: 'paper', token: '--paper' },
  { name: 'surface', token: '--surface' },
  { name: 'surface-2', token: '--surface-2' },
  { name: 'surface-3', token: '--surface-3' },
  { name: 'ink', token: '--ink' },
  { name: 'muted', token: '--muted' },
  { name: 'line', token: '--line' },
  { name: 'accent', token: '--accent' },
  { name: 'accent-soft', token: '--accent-soft' },
  { name: 'ok', token: '--ok' },
  { name: 'warn', token: '--warn' },
  { name: 'err', token: '--err' },
  { name: 'info', token: '--info' },
];

/** T-01 acceptance surface: tokens, type scale, primitives, light + dark. */
export function TokenSheet() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="label-caps mb-2">Design system · v1</p>
          <h1 className="font-display text-[50px] leading-[1.05] tracking-[-0.02em]">
            Data workbench
          </h1>
          <p className="mt-2 max-w-xl text-ink-2">
            Warm paper, precise hairlines, one rust accent. The data stays the loudest thing on
            screen.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? 'Mode gelap' : 'Mode terang'}
        </Button>
      </header>

      <section className="mb-10">
        <h2 className="label-caps mb-3">Palette</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {swatches.map((s) => (
            <div key={s.token} className="rounded-md border border-line p-2">
              <div
                className="mb-2 h-12 rounded-sm border border-line"
                style={{ background: `var(${s.token})` }}
              />
              <p className="text-[12px] text-ink-2">{s.name}</p>
              <p className="num text-[11px] text-muted">{s.token}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="label-caps">Type</h2>
            <Badge tone="accent">3 families</Badge>
          </CardHeader>
          <CardBody className="space-y-4">
            <p className="font-display text-[38px] leading-[1.05]">Siapa yang belum membeli?</p>
            <p className="text-[15px] leading-relaxed text-ink-2">
              Interface text runs at 15 px with a 1.55 line-height. Secondary copy uses ink-2.
            </p>
            <p className="num text-[13px] text-muted">
              SELECT p.nama, COUNT(o.id) FROM pelanggan p …
            </p>
            <p className="label-caps">Section label</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="label-caps">Controls</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary">Periksa</Button>
              <Button variant="secondary">Reset</Button>
              <Button variant="ghost">Batal</Button>
              <Button variant="destructive">Hapus</Button>
              <Button variant="link">Lihat solusi</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="ok">Lulus mandiri</Badge>
              <Badge tone="warn">Dengan bantuan</Badge>
              <Badge tone="err">Error SQL</Badge>
              <Badge tone="info">Dipotong</Badge>
              <Badge tone="neutral">12 baris</Badge>
            </div>
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="num text-[12px] text-muted">Ctrl/⌘ + Enter</p>
              <p className="text-[13px]">Jalankan query</p>
            </div>
          </CardBody>
        </Card>
      </section>

      <section>
        <h2 className="label-caps mb-3">Data table</h2>
        <Card className="overflow-hidden">
          <table className="w-full text-[13px]">
            <thead className="bg-surface-2 text-ink-2">
              <tr>
                <th className="border-b border-line px-3 py-2 text-left font-medium">nama</th>
                <th className="border-b border-line px-3 py-2 text-left font-medium">kota</th>
                <th className="border-b border-line px-3 py-2 text-right font-medium">total</th>
                <th className="border-b border-line px-3 py-2 text-left font-medium">tanggal</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Anisa', 'Bandung', '125000', '2026-01-04'],
                ['Bima', '—', '98000', '2026-01-19'],
                ['Citra', 'Jakarta', '0', '2026-02-02'],
              ].map((row) => (
                <tr key={row[0]} className="odd:bg-surface even:bg-surface-2/50">
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={
                        'border-b border-line px-3 py-2 ' +
                        (i === 2 ? 'num text-right' : '') +
                        (cell === '—' ? ' text-muted italic' : '')
                      }
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
