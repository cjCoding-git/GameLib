import esbuild from 'esbuild';
import path from 'node:path';

console.log("Starting esbuild...");

const outfile = process.env.UNMINIFIED_OUT || 'dist/GameLib.js';
const inlineTerrainWorkerPlugin = {
  name: 'inline-terrain-worker',
  setup(build) {
    build.onResolve({ filter: /\.worker\.js\?worker$/ }, args => {
      const [entryPoint] = args.path.split('?');
      return {
        path: path.resolve(args.resolveDir, entryPoint),
        namespace: 'inline-terrain-worker',
      };
    });

    build.onLoad({ filter: /.*/, namespace: 'inline-terrain-worker' }, async args => {
      const result = await esbuild.build({
        entryPoints: [args.path],
        bundle: true,
        write: false,
        format: 'iife',
        platform: 'browser',
        external: ['ws', 'crypto', 'path', 'fs'],
        loader: {
          '.glsl': 'text',
          '.include': 'text',
          '.txt': 'text'
        }
      });
      const workerSource = result.outputFiles[0].text;
      return {
        contents: `export default ${JSON.stringify(workerSource)};`,
        loader: 'js',
      };
    });
  },
};

try {
  await esbuild.build({
    entryPoints: ['src/index.js'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    outfile,
    external: ['ws', 'crypto', 'path', 'fs'],
    loader: {
      '.glsl': 'text',
      '.include': 'text',
      '.txt': 'text'
    },
    plugins: [inlineTerrainWorkerPlugin],
  });
  console.log("Esbuild finished running!");
} catch (error) {
  console.error(error);
  process.exit(1);
}
