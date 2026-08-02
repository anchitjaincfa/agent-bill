import { Callout } from "../ui/Callout";
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeaderCell,
} from "../ui/Table";
import type { CoverageComparisonRow } from "./types";

export interface CoverageDiffProps {
  leftLabel: string;
  rightLabel: string;
  rows: readonly CoverageComparisonRow[];
}

export function CoverageDiff({ leftLabel, rightLabel, rows }: CoverageDiffProps) {
  return (
    <section aria-labelledby="coverage-diff-title" className="space-y-4">
      <div>
        <h2 id="coverage-diff-title" className="text-xl font-bold tracking-tight">
          Fictional coverage comparison
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Side-by-side values are educational examples. Verify real policy documents separately.
        </p>
      </div>
      <Callout tone="caution" title="Illustration only">
        These values do not describe an available policy, confirm coverage, or establish eligibility.
      </Callout>
      <TableFrame>
        <Table>
          <caption className="sr-only">
            Coverage differences between two fictional demo offers
          </caption>
          <TableHead>
            <tr>
              <TableHeaderCell scope="col">Coverage detail</TableHeaderCell>
              <TableHeaderCell scope="col">
                {leftLabel}
                <span className="block text-xs font-medium text-violet-800">Fictional offer</span>
              </TableHeaderCell>
              <TableHeaderCell scope="col">
                {rightLabel}
                <span className="block text-xs font-medium text-violet-800">Fictional offer</span>
              </TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <tr key={row.id}>
                <TableHeaderCell scope="row" className="text-slate-950">{row.label}</TableHeaderCell>
                <TableCell>
                  <span className="font-medium">{row.left}</span>
                  {row.leftNote ? <span className="mt-1 block text-xs leading-5 text-slate-500">{row.leftNote}</span> : null}
                </TableCell>
                <TableCell>
                  <span className="font-medium">{row.right}</span>
                  {row.rightNote ? <span className="mt-1 block text-xs leading-5 text-slate-500">{row.rightNote}</span> : null}
                </TableCell>
              </tr>
            ))}
          </TableBody>
        </Table>
      </TableFrame>
    </section>
  );
}
