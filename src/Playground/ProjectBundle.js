export const BUNDLE_EXTENSION = ".glproj";
export const BUNDLE_FORMAT = "gamelib-project-bundle";
export const BUNDLE_FORMAT_VERSION = 1;

const MAX_ARCHIVE_BYTES = 512 * 1024 * 1024; // 512 MB uncompressed safety cap
const MAX_ENTRY_COUNT = 2000;

const ZIP_SIG_LOCAL = 0x04034b50;
const ZIP_SIG_CD = 0x02014b50;
const ZIP_SIG_EOCD = 0x06054b50;
const ZIP_METHOD_STORE = 0;
const ZIP_METHOD_DEFLATE = 8;
const ZIP_FLAG_UTF8 = 0x0800;

const ALREADY_COMPRESSED_EXTS = new Set([
  "png", "jpg", "jpeg", "webp", "gif", "avif",
  "mp3", "ogg", "oga", "m4a", "aac", "flac",
  "mp4", "webm", "zip", "gz", "woff2", "glb"
]);

const MIME_TO_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/webm": "webm",
  "model/gltf-binary": "glb",
  "model/gltf+json": "gltf",
  "application/json": "json",
  "text/plain": "txt",
  "text/javascript": "js",
  "application/javascript": "js"
};

const EXT_TO_MIME = Object.fromEntries(
  Object.entries(MIME_TO_EXT).map(([mime, ext]) => [ext, mime])
);

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const lenientDecoder = new TextDecoder("utf-8");

const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function toDosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((Math.floor(date.getSeconds() / 2)) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function concatUint8Arrays(chunks, totalLength) {
  const out = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

async function readStreamWithLimit(readable, maxBytes) {
  const reader = readable.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel("Exceeded maximum uncompressed size");
        throw new Error(`Archive entry exceeds safety limit (${maxBytes} bytes).`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return concatUint8Arrays(chunks, total);
}

async function tryDeflateRaw(bytes) {
  if (typeof CompressionStream === "undefined" || bytes.byteLength < 64) {
    return null;
  }
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const compressed = await readStreamWithLimit(stream, bytes.byteLength);
    return compressed.byteLength < bytes.byteLength ? compressed : null;
  } catch {
    return null;
  }
}

async function inflateRaw(compressedBytes, maxBytes) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser does not support DecompressionStream('deflate-raw').");
  }
  const stream = new Blob([compressedBytes]).stream().pipeThrough(
    new DecompressionStream("deflate-raw")
  );
  return readStreamWithLimit(stream, maxBytes);
}

function isSafeZipPath(path) {
  if (!path || typeof path !== "string") return false;
  if (path.includes("\0") || path.includes("\\")) return false;
  if (path.startsWith("/") || /^[a-zA-Z]:/.test(path)) return false;
  const parts = path.split("/");
  return parts.every((seg) => seg !== "" && seg !== "." && seg !== "..");
}

function sanitizeSegment(str, fallback = "item") {
  const cleaned = String(str ?? "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^\.+/, "")
    .replace(/_+/g, "_")
    .slice(0, 80);
  return cleaned || fallback;
}

function guessExtension(asset, mimeType) {
  for (const candidate of [asset?.fileName, asset?.filename, asset?.name]) {
    if (typeof candidate === "string") {
      const m = candidate.trim().match(/\.([a-zA-Z0-9]{1,10})$/);
      if (m) return m[1].toLowerCase();
    }
  }
  const normalizedMime = String(mimeType || "").split(";")[0].trim().toLowerCase();
  return MIME_TO_EXT[normalizedMime] || "bin";
}

function dataUrlToBytes(dataUrl) {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(5, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  const mimeType = header.split(";")[0].trim() || "application/octet-stream";

  if (/;base64/i.test(header)) {
    const binary = atob(body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { bytes, mimeType };
  }
  return { bytes: encoder.encode(decodeURIComponent(body)), mimeType };
}

function cloneSerializable(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  const t = typeof value;
  if (t === "string" || t === "number" || t === "boolean") return value;
  if (t === "function" || t === "symbol" || t === "bigint") return undefined;

  if (typeof Blob !== "undefined" && value instanceof Blob) return undefined;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return undefined;
  if (typeof Element !== "undefined" && value instanceof Element) return undefined;

  if (seen.has(value)) {
    throw new Error("Project contains a circular reference and cannot be serialized.");
  }
  seen.add(value);

  try {
    if (Array.isArray(value)) {
      return value.map((item) => cloneSerializable(item, seen));
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const cloned = cloneSerializable(v, seen);
      if (cloned !== undefined) out[k] = cloned;
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

const STRIP_ASSET_FIELDS = new Set([
  "blob", "bytes", "buffer", "data", "dataUrl", "base64",
  "objectUrl", "previewUrl", "cachedBlob", "_blob"
]);

async function extractAssetPayload(project, asset) {
  const fallbackMime = asset?.mimeType || "application/octet-stream";

  // 1. Preferred project hook
  if (typeof project?.getAssetBlob === "function" && asset?.id) {
    try {
      const blob = await project.getAssetBlob(asset.id);
      if (blob instanceof Blob) {
        return {
          bytes: new Uint8Array(await blob.arrayBuffer()),
          mimeType: blob.type || fallbackMime
        };
      }
    } catch {
      // Fall through to inline field inspection
    }
  }

  // 2. Direct binary fields
  if (asset?.blob instanceof Blob) {
    return {
      bytes: new Uint8Array(await asset.blob.arrayBuffer()),
      mimeType: asset.blob.type || fallbackMime
    };
  }
  if (asset?.bytes instanceof Uint8Array) {
    return { bytes: asset.bytes, mimeType: fallbackMime };
  }
  if (asset?.data instanceof ArrayBuffer) {
    return { bytes: new Uint8Array(asset.data), mimeType: fallbackMime };
  }

  // 3. Data URL or base64 payload
  for (const field of [asset?.dataUrl, asset?.src, asset?.url]) {
    if (typeof field === "string" && field.startsWith("data:")) {
      const parsed = dataUrlToBytes(field);
      if (parsed) return parsed;
    }
  }
  if (typeof asset?.base64 === "string" && asset.base64.trim()) {
    try {
      const binary = atob(asset.base64.trim());
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return { bytes, mimeType: fallbackMime };
    } catch {
      return null;
    }
  }

  // 4. Plain-text asset formats (e.g., GLSL shaders, JSON data, scripts)
  for (const field of [asset?.content, asset?.text, asset?.source]) {
    if (typeof field === "string") {
      return {
        bytes: encoder.encode(field),
        mimeType: fallbackMime === "application/octet-stream" ? "text/plain" : fallbackMime
      };
    }
  }

  return null;
}

/**
 * Builds a standard ZIP archive Uint8Array from [{ path, bytes, compress? }].
 */
export async function buildZipArchive(entries) {
  const { dosTime, dosDate } = toDosDateTime(new Date());
  const localParts = [];
  const cdParts = [];
  let localOffset = 0;
  let cdLength = 0;

  for (const entry of entries) {
    if (!isSafeZipPath(entry.path)) {
      throw new Error(`Refusing to write unsafe archive path: ${entry.path}`);
    }
    const raw = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes);
    const nameBytes = encoder.encode(entry.path);
    const checksum = crc32(raw);

    let payload = raw;
    let method = ZIP_METHOD_STORE;
    if (entry.compress !== false) {
      const deflated = await tryDeflateRaw(raw);
      if (deflated) {
        payload = deflated;
        method = ZIP_METHOD_DEFLATE;
      }
    }

    // Local File Header (30 bytes + filename)
    const lh = new Uint8Array(30 + nameBytes.byteLength);
    const ldv = new DataView(lh.buffer);
    ldv.setUint32(0, ZIP_SIG_LOCAL, true);
    ldv.setUint16(4, 20, true); // version needed
    ldv.setUint16(6, ZIP_FLAG_UTF8, true);
    ldv.setUint16(8, method, true);
    ldv.setUint16(10, dosTime, true);
    ldv.setUint16(12, dosDate, true);
    ldv.setUint32(14, checksum, true);
    ldv.setUint32(18, payload.byteLength, true);
    ldv.setUint32(22, raw.byteLength, true);
    ldv.setUint16(26, nameBytes.byteLength, true);
    ldv.setUint16(28, 0, true); // extra length
    lh.set(nameBytes, 30);

    localParts.push(lh, payload);

    // Central Directory Header (46 bytes + filename)
    const cd = new Uint8Array(46 + nameBytes.byteLength);
    const cdv = new DataView(cd.buffer);
    cdv.setUint32(0, ZIP_SIG_CD, true);
    cdv.setUint16(4, 20, true); // version made by
    cdv.setUint16(6, 20, true); // version needed
    cdv.setUint16(8, ZIP_FLAG_UTF8, true);
    cdv.setUint16(10, method, true);
    cdv.setUint16(12, dosTime, true);
    cdv.setUint16(14, dosDate, true);
    cdv.setUint32(16, checksum, true);
    cdv.setUint32(20, payload.byteLength, true);
    cdv.setUint32(24, raw.byteLength, true);
    cdv.setUint16(28, nameBytes.byteLength, true);
    cdv.setUint16(30, 0, true); // extra length
    cdv.setUint16(32, 0, true); // comment length
    cdv.setUint16(34, 0, true); // disk start
    cdv.setUint16(36, 0, true); // internal attrs
    cdv.setUint32(38, 0, true); // external attrs
    cdv.setUint32(42, localOffset, true);
    cd.set(nameBytes, 46);

    cdParts.push(cd);
    localOffset += lh.byteLength + payload.byteLength;
    cdLength += cd.byteLength;
  }

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, ZIP_SIG_EOCD, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, cdLength, true);
  edv.setUint32(16, localOffset, true);
  edv.setUint16(20, 0, true);

  const totalLength = localOffset + cdLength + eocd.byteLength;
  return concatUint8Arrays([...localParts, ...cdParts, eocd], totalLength);
}

/**
 * Reads a standard ZIP archive (STORE and DEFLATE) into a Map<path, Uint8Array>.
 */
export async function readZipArchive(arrayBuffer, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_ARCHIVE_BYTES;
  const maxEntries = options.maxEntries ?? MAX_ENTRY_COUNT;
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.byteLength < 22) {
    throw new Error("File is too small to be a valid .glproj bundle.");
  }

  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const minEocd = Math.max(0, bytes.byteLength - 22 - 65535);
  let eocdOffset = -1;
  for (let i = bytes.byteLength - 22; i >= minEocd; i--) {
    if (dv.getUint32(i, true) === ZIP_SIG_EOCD) {
      const commentLen = dv.getUint16(i + 20, true);
      if (i + 22 + commentLen === bytes.byteLength) {
        eocdOffset = i;
        break;
      }
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid .glproj file: ZIP archive directory not found.");
  }

  const diskNum = dv.getUint16(eocdOffset + 4, true);
  const cdDisk = dv.getUint16(eocdOffset + 6, true);
  const totalEntries = dv.getUint16(eocdOffset + 10, true);
  const cdSize = dv.getUint32(eocdOffset + 12, true);
  const cdOffset = dv.getUint32(eocdOffset + 16, true);

  if (diskNum !== 0 || cdDisk !== 0) {
    throw new Error("Multi-disk ZIP archives are not supported.");
  }
  if (totalEntries === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    throw new Error("Zip64 archives (>4 GB) are not supported.");
  }
  if (totalEntries > maxEntries) {
    throw new Error(`Archive has too many entries (${totalEntries}; max ${maxEntries}).`);
  }
  const cdEnd = cdOffset + cdSize;
  if (cdEnd > eocdOffset) {
    throw new Error("Corrupted .glproj file: central directory out of bounds.");
  }

  const files = new Map();
  let remainingBudget = maxBytes;
  let pos = cdOffset;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (pos + 46 > cdEnd || dv.getUint32(pos, true) !== ZIP_SIG_CD) {
      throw new Error("Corrupted .glproj file: bad central directory entry.");
    }

    const flags = dv.getUint16(pos + 8, true);
    const method = dv.getUint16(pos + 10, true);
    const expectedCrc = dv.getUint32(pos + 16, true);
    const compressedSize = dv.getUint32(pos + 20, true);
    const uncompressedSize = dv.getUint32(pos + 24, true);
    const nameLen = dv.getUint16(pos + 28, true);
    const extraLen = dv.getUint16(pos + 30, true);
    const commentLen = dv.getUint16(pos + 32, true);
    const localHeaderOffset = dv.getUint32(pos + 42, true);

    const nextPos = pos + 46 + nameLen + extraLen + commentLen;
    if (nextPos > cdEnd) {
      throw new Error("Corrupted .glproj file: truncated directory entry.");
    }

    const nameBytes = bytes.subarray(pos + 46, pos + 46 + nameLen);
    const entryPath = (flags & ZIP_FLAG_UTF8)
      ? decoder.decode(nameBytes)
      : lenientDecoder.decode(nameBytes);

    pos = nextPos;

    // Skip explicit directory entries
    if (entryPath.endsWith("/")) continue;

    if (!isSafeZipPath(entryPath)) {
      throw new Error(`Unsafe path in archive: ${entryPath}`);
    }
    if (flags & 0x01) {
      throw new Error(`Encrypted entries are not supported: ${entryPath}`);
    }
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff || localHeaderOffset === 0xffffffff) {
      throw new Error(`Zip64 entry is not supported: ${entryPath}`);
    }
    if (uncompressedSize > remainingBudget) {
      throw new Error(`Archive exceeds uncompressed safety limit (${maxBytes} bytes).`);
    }
    if (localHeaderOffset + 30 > bytes.byteLength || dv.getUint32(localHeaderOffset, true) !== ZIP_SIG_LOCAL) {
      throw new Error(`Corrupted local header for entry: ${entryPath}`);
    }

    const localNameLen = dv.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = dv.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.byteLength) {
      throw new Error(`Truncated data for entry: ${entryPath}`);
    }

    const compressed = bytes.subarray(dataStart, dataEnd);
    let data;
    if (method === ZIP_METHOD_STORE) {
      data = compressed.slice();
    } else if (method === ZIP_METHOD_DEFLATE) {
      data = await inflateRaw(compressed, remainingBudget);
    } else {
      throw new Error(`Unsupported compression method (${method}) for: ${entryPath}`);
    }

    if (data.byteLength !== uncompressedSize) {
      throw new Error(`Size mismatch while reading: ${entryPath}`);
    }
    if (crc32(data) !== expectedCrc) {
      throw new Error(`Checksum mismatch while reading: ${entryPath}`);
    }

    remainingBudget -= data.byteLength;
    files.set(entryPath, data);
  }

  return files;
}

/**
 * Exports a project into a bundled .glproj Blob.
 * options.serializeProject(project) may be provided to customize JSON serialization.
 */
export async function exportProjectBundle(project, options = {}) {
  if (!project) throw new Error("No active project to export.");

  const rawData = typeof options.serializeProject === "function"
    ? options.serializeProject(project)
    : typeof project.toJSON === "function"
      ? project.toJSON()
      : project;

  const projectData = cloneSerializable(rawData) || {};
  const sourceAssets = Array.isArray(project.assets)
    ? project.assets
    : Array.isArray(projectData.assets)
      ? projectData.assets
      : [];

  const zipEntries = [];
  const manifestAssets = [];
  const cleanedAssets = [];
  const warnings = [];
  const usedPaths = new Set();
  let totalAssetBytes = 0;

  for (let i = 0; i < sourceAssets.length; i++) {
    const rawAsset = sourceAssets[i];
    if (!rawAsset || typeof rawAsset !== "object") continue;

    const assetId = rawAsset.id || `asset_${i + 1}`;
    const assetMeta = {};
    for (const [k, v] of Object.entries(rawAsset)) {
      if (STRIP_ASSET_FIELDS.has(k)) continue;
      const cloned = cloneSerializable(v);
      if (cloned !== undefined) assetMeta[k] = cloned;
    }
    assetMeta.id = assetId;

    const payload = await extractAssetPayload(project, { ...rawAsset, id: assetId });
    if (!payload) {
      warnings.push(`Missing binary data for asset "${rawAsset.name || assetId}".`);
      cleanedAssets.push(assetMeta);
      continue;
    }

    const ext = guessExtension(rawAsset, payload.mimeType);
    const baseName = sanitizeSegment(assetId, `asset_${i + 1}`);
    let bundlePath = `assets/${baseName}.${ext}`;
    let counter = 2;
    while (usedPaths.has(bundlePath.toLowerCase())) {
      bundlePath = `assets/${baseName}_${counter++}.${ext}`;
    }
    usedPaths.add(bundlePath.toLowerCase());

    assetMeta.mimeType = payload.mimeType || assetMeta.mimeType || EXT_TO_MIME[ext] || "application/octet-stream";
    assetMeta.size = payload.bytes.byteLength;
    assetMeta.bundlePath = bundlePath;
    cleanedAssets.push(assetMeta);

    manifestAssets.push({
      id: assetId,
      name: rawAsset.name || assetId,
      category: rawAsset.category || "",
      mimeType: assetMeta.mimeType,
      path: bundlePath,
      size: payload.bytes.byteLength,
      crc32: crc32(payload.bytes).toString(16).padStart(8, "0")
    });

    zipEntries.push({
      path: bundlePath,
      bytes: payload.bytes,
      compress: !ALREADY_COMPRESSED_EXTS.has(ext)
    });
    totalAssetBytes += payload.bytes.byteLength;
  }

  projectData.assets = cleanedAssets;

  const projectName = projectData.metadata?.name || project.metadata?.name || "Untitled Project";
  const manifest = {
    format: BUNDLE_FORMAT,
    formatVersion: BUNDLE_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    projectId: projectData.id || project.id || "",
    projectName,
    mode: projectData.engineType || project.engineType || "2d",
    scriptingMode: projectData.scriptingMode || project.scriptingMode || "visual",
    assetCount: manifestAssets.length,
    sceneCount: Array.isArray(projectData.scenes) ? projectData.scenes.length : 0,
    graphCount: Array.isArray(projectData.codeBlocks) ? projectData.codeBlocks.length : 0,
    scriptCount: Array.isArray(projectData.scripts) ? projectData.scripts.length : 0,
    shaderCount: Array.isArray(projectData.shaders) ? projectData.shaders.length : 0,
    modelCount: Array.isArray(projectData.models) ? projectData.models.length : 0,
    terrainCount: Array.isArray(projectData.terrains) ? projectData.terrains.length : 0,
    materialCount: Array.isArray(projectData.materials) ? projectData.materials.length : 0,
    totalAssetBytes,
    assets: manifestAssets
  };

  zipEntries.unshift(
    { path: "manifest.json", bytes: encoder.encode(JSON.stringify(manifest, null, 2)), compress: true },
    { path: "project.json", bytes: encoder.encode(JSON.stringify(projectData, null, 2)), compress: true }
  );

  const archiveBytes = await buildZipArchive(zipEntries);
  const blob = new Blob([archiveBytes], { type: "application/octet-stream" });
  const filename = `${sanitizeSegment(projectName, "project")}${BUNDLE_EXTENSION}`;

  return { blob, filename, manifest, warnings };
}

export async function downloadProjectBundle(project, options = {}) {
  const result = await exportProjectBundle(project, options);
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Delay revoke so downloads start reliably across browsers
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return result;
}

/**
 * Parses and validates a .glproj File/Blob into project JSON + asset Blobs.
 */
export async function importProjectBundle(fileOrBlob, options = {}) {
  if (!fileOrBlob || typeof fileOrBlob.arrayBuffer !== "function") {
    throw new Error("Please select a valid .glproj file.");
  }

  const files = await readZipArchive(await fileOrBlob.arrayBuffer(), options);
  const manifestBytes = files.get("manifest.json");
  const projectBytes = files.get("project.json");
  if (!manifestBytes || !projectBytes) {
    throw new Error("Invalid .glproj bundle: missing manifest.json or project.json.");
  }

  let manifest;
  let projectData;
  try {
    manifest = JSON.parse(decoder.decode(manifestBytes));
    projectData = JSON.parse(decoder.decode(projectBytes));
  } catch (err) {
    throw new Error(`Invalid JSON inside .glproj bundle: ${err.message}`);
  }

  if (manifest?.format !== BUNDLE_FORMAT) {
    throw new Error(`Unrecognized project bundle format: ${manifest?.format || "unknown"}.`);
  }
  if (Number(manifest.formatVersion) > BUNDLE_FORMAT_VERSION) {
    throw new Error(
      `Bundle version ${manifest.formatVersion} is newer than supported version ${BUNDLE_FORMAT_VERSION}.`
    );
  }

  const warnings = [];
  const assetBlobsById = new Map();
  const assetBlobsByPath = new Map();

  for (const entry of Array.isArray(manifest.assets) ? manifest.assets : []) {
    const raw = files.get(entry.path);
    if (!raw) {
      warnings.push(`Missing bundled file: ${entry.path}`);
      continue;
    }
    if (entry.crc32 && crc32(raw).toString(16).padStart(8, "0") !== String(entry.crc32).toLowerCase()) {
      warnings.push(`Checksum mismatch for asset "${entry.name || entry.id}".`);
    }
    const blob = new Blob([raw], { type: entry.mimeType || "application/octet-stream" });
    assetBlobsByPath.set(entry.path, blob);
    if (entry.id) assetBlobsById.set(entry.id, blob);
  }

  // Also index any asset referenced only via project.json's bundlePath
  for (const asset of Array.isArray(projectData.assets) ? projectData.assets : []) {
    if (!asset?.id || assetBlobsById.has(asset.id) || !asset.bundlePath) continue;
    const raw = files.get(asset.bundlePath);
    if (!raw) {
      warnings.push(`Asset "${asset.name || asset.id}" references missing file ${asset.bundlePath}.`);
      continue;
    }
    const blob = new Blob([raw], { type: asset.mimeType || "application/octet-stream" });
    assetBlobsByPath.set(asset.bundlePath, blob);
    assetBlobsById.set(asset.id, blob);
  }

  return { manifest, projectData, assetBlobsById, assetBlobsByPath, warnings };
}

/**
 * Utility for IDE shells that store assets as base64 (matching game.getAssetBlob).
 */
export async function blobToBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Creates a drop-in Export / Import toolbar control pair + hidden file input.
 */
export function createProjectBundleButtons({
  getProject,
  onImportBundle,
  serializeProject,
  onLog
} = {}) {
  const wrap = document.createElement("div");
  wrap.className = "glb-bundle-actions";
  wrap.style.cssText = "display:inline-flex;align-items:center;gap:6px;";

  const btnStyle =
    "height:28px;padding:0 10px;border-radius:6px;border:1px solid #cbd5e1;" +
    "background:#ffffff;color:#334155;font:600 12px/1 ui-sans-serif,system-ui,-apple-system,sans-serif;" +
    "cursor:pointer;";

  const exportBtn = document.createElement("button");
  exportBtn.type = "button";
  exportBtn.textContent = "Export .glproj";
  exportBtn.style.cssText = btnStyle;

  const importBtn = document.createElement("button");
  importBtn.type = "button";
  importBtn.textContent = "Import .glproj";
  importBtn.style.cssText = btnStyle;

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = `${BUNDLE_EXTENSION},application/zip,application/octet-stream`;
  fileInput.style.display = "none";

  exportBtn.addEventListener("click", async () => {
    const project = getProject?.();
    if (!project) return;
    exportBtn.disabled = true;
    try {
      const res = await downloadProjectBundle(project, { serializeProject });
      res.warnings.forEach((w) => onLog?.(w, "warn"));
      onLog?.(`Exported ${res.filename} (${res.manifest.assetCount} assets).`, "info");
    } catch (err) {
      onLog?.(`Export failed: ${err?.message || String(err)}`, "error");
    } finally {
      exportBtn.disabled = false;
    }
  });

  importBtn.addEventListener("click", () => {
    fileInput.value = ""; // Allows re-importing the same file
    fileInput.click();
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    importBtn.disabled = true;
    try {
      const bundle = await importProjectBundle(file);
      bundle.warnings.forEach((w) => onLog?.(w, "warn"));
      await onImportBundle?.(bundle, file);
      onLog?.(
        `Imported "${bundle.manifest.projectName}" (${bundle.manifest.assetCount} assets).`,
        "info"
      );
    } catch (err) {
      onLog?.(`Import failed: ${err?.message || String(err)}`, "error");
    } finally {
      importBtn.disabled = false;
    }
  });

  wrap.append(exportBtn, importBtn, fileInput);
  return { element: wrap, exportBtn, importBtn, fileInput };
}
