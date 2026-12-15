const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let index = 0; index < data.length; index += 1) {
    crc = CRC_TABLE[(crc ^ data[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date: Date): { time: number; date: number } {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, date: day };
}

export function textBytes(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

export function buildZip(entries: ZipEntry[]): Blob {
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  const { time, date } = dosDateTime(new Date());
  let offset = 0;

  const push16 = (target: Uint8Array, position: number, value: number): void => {
    target[position] = value & 0xff;
    target[position + 1] = (value >>> 8) & 0xff;
  };
  const push32 = (target: Uint8Array, position: number, value: number): void => {
    target[position] = value & 0xff;
    target[position + 1] = (value >>> 8) & 0xff;
    target[position + 2] = (value >>> 16) & 0xff;
    target[position + 3] = (value >>> 24) & 0xff;
  };

  for (const entry of entries) {
    const name = textBytes(entry.name);
    const crc = crc32(entry.data);
    const local = new Uint8Array(30 + name.length);
    push32(local, 0, 0x04034b50);
    push16(local, 4, 20);
    push16(local, 6, 0x0800);
    push16(local, 8, 0);
    push16(local, 10, time);
    push16(local, 12, date);
    push32(local, 14, crc);
    push32(local, 18, entry.data.length);
    push32(local, 22, entry.data.length);
    push16(local, 26, name.length);
    push16(local, 28, 0);
    local.set(name, 30);

    chunks.push(local, entry.data);

    const directory = new Uint8Array(46 + name.length);
    push32(directory, 0, 0x02014b50);
    push16(directory, 4, 20);
    push16(directory, 6, 20);
    push16(directory, 8, 0x0800);
    push16(directory, 10, 0);
    push16(directory, 12, time);
    push16(directory, 14, date);
    push32(directory, 16, crc);
    push32(directory, 20, entry.data.length);
    push32(directory, 24, entry.data.length);
    push16(directory, 28, name.length);
    push16(directory, 30, 0);
    push16(directory, 32, 0);
    push16(directory, 34, 0);
    push16(directory, 36, 0);
    push32(directory, 38, 0);
    push32(directory, 42, offset);
    directory.set(name, 46);
    central.push(directory);

    offset += local.length + entry.data.length;
  }

  const centralSize = central.reduce((sum, chunk) => sum + chunk.length, 0);
  const end = new Uint8Array(22);
  push32(end, 0, 0x06054b50);
  push16(end, 4, 0);
  push16(end, 6, 0);
  push16(end, 8, entries.length);
  push16(end, 10, entries.length);
  push32(end, 12, centralSize);
  push32(end, 16, offset);
  push16(end, 20, 0);

  const all = new Uint8Array(offset + centralSize + end.length);
  let cursor = 0;
  for (const chunk of [...chunks, ...central, end]) {
    all.set(chunk, cursor);
    cursor += chunk.length;
  }

  return new Blob([all], { type: 'application/zip' });
}
