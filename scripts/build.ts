/** Builds the editor and the embed page into dist/ as static files for GitHub Pages. */
import tailwind from 'bun-plugin-tailwind';
import { rm } from 'node:fs/promises';

const OUTDIR = 'dist';
const KILOBYTE = 1024;

await rm(OUTDIR, { force: true, recursive: true });

const result = await Bun.build({
  define: { 'process.env.NODE_ENV': '"production"' },
  entrypoints: ['src/index.html', 'src/embed.html'],
  minify: true,
  outdir: OUTDIR,
  plugins: [tailwind],
  sourcemap: 'linked',
  target: 'browser',
});

if (!result.success) {
  throw new AggregateError(result.logs, 'Build failed');
}

for (const output of result.outputs) {
  console.log(
    `${output.path.replace(`${process.cwd()}/`, '')}  ${(output.size / KILOBYTE).toFixed(1)} KB`,
  );
}
