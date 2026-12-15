import { parsePoints, serializePoints } from './points';
import type { MapPoint } from './points';

/**
 * A map travels in the URL fragment as `#m=<base64url(deflate-raw(JSON))>`.
 * Browsers never send the fragment to the server, so the embed page can be a static file.
 */
const HASH_PREFIX = 'm=';
const HASH_PATTERN = /(?:^|#)m=(?<data>[\w-]+)/u;
/** Upper bound for decompressed data, so a crafted link cannot exhaust memory. */
const MAX_DECODED_BYTES = 1_000_000;
const CHUNK_SIZE = 0x80_00;

type Bytes = Uint8Array<ArrayBuffer>;

async function pipe(bytes: Bytes, stream: CompressionStream | DecompressionStream): Promise<Bytes> {
  const output = new Blob([bytes]).stream().pipeThrough(stream);
  const chunks: Bytes[] = [];
  let size = 0;
  for await (const chunk of output) {
    size += chunk.byteLength;
    if (size > MAX_DECODED_BYTES) {
      throw new RangeError('Map data is too large');
    }
    chunks.push(chunk);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

function toBase64Url(bytes: Bytes): string {
  // Chunked fromCodePoint builds the 1-byte-per-char binary string btoa() expects.
  let binary = '';
  for (let index = 0; index < bytes.length; index += CHUNK_SIZE) {
    binary += String.fromCodePoint(...bytes.subarray(index, index + CHUNK_SIZE));
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/[=]+$/u, '');
}

function fromBase64Url(text: string): Bytes {
  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
  return Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
}

/** Encodes points into a URL fragment, without the leading `#`. */
async function encodePoints(points: readonly MapPoint[]): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(serializePoints(points)));
  const compressed = await pipe(json, new CompressionStream('deflate-raw'));
  return HASH_PREFIX + toBase64Url(compressed);
}

/**
 * Finds a map fragment in a URL, a fragment, or a pasted embed code and decodes it.
 * Returns null when there is none or it is damaged.
 */
async function decodePoints(text: string): Promise<MapPoint[] | null> {
  const data = HASH_PATTERN.exec(text.trim())?.groups?.data;
  if (data === undefined) {
    return null;
  }
  try {
    const json = await pipe(fromBase64Url(data), new DecompressionStream('deflate-raw'));
    return parsePoints(JSON.parse(new TextDecoder().decode(json)));
  } catch {
    return null;
  }
}

export { decodePoints, encodePoints };
