// Workers Static Assets can return the entire MP4 even when a browser requests
// only the first two bytes or seeks. Keep the stream bounded to one chunk at a time.
function mediaSlice(body: ReadableStream<Uint8Array>, start: number, end: number) {
  const reader = body.getReader();
  let offset = 0;
  const slice = new ReadableStream<Uint8Array>({
    async pull(controller) {
      while (offset <= end) {
        const { value, done } = await reader.read();
        if (done) {
          controller.error(new Error('Unexpected end of media asset'));
          return;
        }
        const before = offset;
        offset += value.byteLength;
        if (offset <= start) continue;
        controller.enqueue(value.subarray(Math.max(0, start - before), end + 1 - before));
        if (offset > end) {
          controller.close();
          await reader.cancel();
        }
        return;
      }
    },
    cancel: reason => reader.cancel(reason),
  });

  // workerd assigns Content-Length from the body itself, ignoring a manually
  // supplied value on streams of unknown length.
  const { FixedLengthStream } = globalThis as typeof globalThis & {
    FixedLengthStream?: new (length: number) => ReadableWritablePair<Uint8Array, Uint8Array>;
  };
  if (!FixedLengthStream) return slice;
  const pipe = new FixedLengthStream(end - start + 1);
  // A cancelled player closes the readable and propagates cancellation upstream.
  void slice.pipeTo(pipe.writable).catch(() => {});
  return pipe.readable;
}

export async function serveMediaRange(request: Request, asset: Response): Promise<Response> {
  if (asset.status !== 200 || !['GET', 'HEAD'].includes(request.method) ||
      !/^\/(?:videos|audio)\/.+\.(mp4|ogg|mp3|m4a)$/i.test(new URL(request.url).pathname) ||
      !/^(?:audio\/|video\/|application\/ogg)/i.test(asset.headers.get('content-type') || '') ||
      asset.headers.has('content-encoding')) return asset;

  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  const full = () => new Response(asset.body, { headers });
  const range = request.headers.get('range');
  const validator = request.headers.get('if-range');
  if (!range || !asset.body || request.method === 'HEAD') return full();
  if (validator && (validator.startsWith('W/') ||
      (validator !== headers.get('etag') && validator !== headers.get('last-modified')))) return full();

  // Multiple ranges and malformed syntax may be ignored per RFC 9110.
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!match || (!match[1] && !match[2])) return full();
  let size = Number(headers.get('content-length'));
  let buffer: ArrayBuffer | undefined;
  if (!Number.isSafeInteger(size) || size <= 0) {
    // Only the static assets binding reaches this path. Some binding versions
    // omit the length of a file, in which case the stream cannot be sliced yet.
    buffer = await asset.arrayBuffer();
    size = buffer.byteLength;
  }
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end || start >= size) {
    if (!buffer) await asset.body.cancel();
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  const body = buffer ? new Uint8Array(buffer, start, end - start + 1)
    : start === 0 && end === size - 1 ? asset.body : mediaSlice(asset.body, start, end);
  return new Response(body, { status: 206, headers });
}
