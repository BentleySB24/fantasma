/* BPS patching and ROM checks for the Fantasma patcher. No page code here, so the same file runs in Node
   for tests (tools/patch/test_patch.js). Everything works on bytes in memory: nothing leaves the device. */
(function (root) {
  'use strict';

  var TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes, end) {
    var c = 0xFFFFFFFF, n = end === undefined ? bytes.length : end;
    for (var i = 0; i < n; i++) c = TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(bytes, at) { return bytes[at] | bytes[at + 1] << 8; }

  function u32(bytes, at) {
    return (bytes[at] | bytes[at + 1] << 8 | bytes[at + 2] << 16 | bytes[at + 3] << 24) >>> 0;
  }

  function ascii(bytes, at, len) {
    var s = '';
    for (var i = 0; i < len; i++) {
      var b = bytes[at + i];
      if (b === 0) break;
      s += b >= 32 && b < 127 ? String.fromCharCode(b) : '?';
    }
    return s;
  }

  function fail(code, detail) {
    var e = new Error(detail || code);
    e.code = code;
    return e;
  }

  // Reads a BPS header and footer without applying anything.
  function readPatch(patch) {
    if (patch.length < 19 || ascii(patch, 0, 4) !== 'BPS1') throw fail('bad-patch', 'not a BPS patch');
    var pos = 4;
    function num() {
      var data = 0, shift = 1;
      for (;;) {
        if (pos >= patch.length) throw fail('bad-patch', 'patch ends early');
        var x = patch[pos++];
        data += (x & 0x7F) * shift;
        if (x & 0x80) return data;
        shift *= 128;
        data += shift;
      }
    }
    var sourceSize = num(), targetSize = num(), metaSize = num();
    pos += metaSize;
    var end = patch.length - 12;
    return {
      sourceSize: sourceSize, targetSize: targetSize, start: pos, end: end, num: num,
      setPos: function (p) { pos = p; }, getPos: function () { return pos; },
      sourceCrc: u32(patch, end), targetCrc: u32(patch, end + 4), patchCrc: u32(patch, end + 8)
    };
  }

  // Applies a BPS patch. Throws with .code 'bad-patch' or 'bad-result'.
  function apply(source, patch) {
    var h = readPatch(patch);
    // The patch's own checksum is checked when the patch carries one (Fantasma's builder writes 0 there);
    // the finished game is always checked against the target checksum below.
    if (h.patchCrc !== 0 && crc32(patch, patch.length - 4) !== h.patchCrc) throw fail('bad-patch', 'patch checksum');
    var target = new Uint8Array(h.targetSize);
    var out = 0, srcRel = 0, tgtRel = 0;
    h.setPos(h.start);
    while (h.getPos() < h.end) {
      var data = h.num(), cmd = data % 4, len = Math.floor(data / 4) + 1, i;
      if (out + len > target.length) throw fail('bad-patch', 'writes past the end');
      if (cmd === 0) {                       // SourceRead
        if (out + len > source.length) throw fail('bad-patch', 'reads past the source');
        target.set(source.subarray(out, out + len), out);
        out += len;
      } else if (cmd === 1) {                // TargetRead
        var p = h.getPos();
        if (p + len > h.end) throw fail('bad-patch', 'data past the end');
        target.set(patch.subarray(p, p + len), out);
        h.setPos(p + len);
        out += len;
      } else {
        var d = h.num(), off = (d % 2 ? -1 : 1) * Math.floor(d / 2);
        if (cmd === 2) {                     // SourceCopy
          srcRel += off;
          if (srcRel < 0 || srcRel + len > source.length) throw fail('bad-patch', 'source copy out of range');
          target.set(source.subarray(srcRel, srcRel + len), out);
          srcRel += len; out += len;
        } else {                             // TargetCopy: may overlap itself, so byte by byte
          tgtRel += off;
          if (tgtRel < 0 || tgtRel >= out) throw fail('bad-patch', 'target copy out of range');
          for (i = 0; i < len; i++) target[out++] = target[tgtRel++];
        }
      }
    }
    if (out !== target.length || crc32(target) !== h.targetCrc) throw fail('bad-result', 'finished game does not match');
    return target;
  }

  var OTHER_GAMES = {
    AXVE: 'Pokemon Ruby', AXPE: 'Pokemon Sapphire', BPRE: 'Pokemon FireRed', BPGE: 'Pokemon LeafGreen'
  };
  var EMERALD_LANG = { J: 'Japanese', D: 'German', F: 'French', I: 'Italian', S: 'Spanish' };

  // Looks at the file the player chose. Returns { ok: true } or { ok: false, code, game }.
  // code: zip, bps-file, archive, not-gba, other-game, emerald-language, already, old-fantasma, changed.
  // A zip is opened first by unzipRom (below); checkRom itself only names it.
  function checkRom(rom, info) {
    var b0 = rom[0], b1 = rom[1];
    if (b0 === 0x50 && b1 === 0x4B) return { ok: false, code: 'zip' };
    if (ascii(rom, 0, 4) === 'BPS1') return { ok: false, code: 'bps-file' };
    if ((b0 === 0x37 && b1 === 0x7A) || ascii(rom, 0, 4) === 'Rar!') return { ok: false, code: 'archive' };
    if (rom.length < 0xC0) return { ok: false, code: 'not-gba' };
    var title = ascii(rom, 0xA0, 12), code = ascii(rom, 0xAC, 4);
    if (rom.length === info.sourceSize && crc32(rom) === info.sourceCrc) return { ok: true };
    if (title.indexOf('FANTASMA') === 0) {
      if (rom.length === info.targetSize && crc32(rom) === info.targetCrc) return { ok: false, code: 'already' };
      return { ok: false, code: 'old-fantasma' };
    }
    if (OTHER_GAMES[code]) return { ok: false, code: 'other-game', game: OTHER_GAMES[code] };
    if (code.slice(0, 3) === 'BPE' && EMERALD_LANG[code[3]]) return { ok: false, code: 'emerald-language', game: EMERALD_LANG[code[3]] };
    if (code === 'BPEE') return { ok: false, code: 'changed' };
    if (rom[0xB2] === 0x96) return { ok: false, code: 'other-game', game: title ? 'a different GBA game (' + title + ')' : 'a different GBA game' };
    return { ok: false, code: 'not-gba' };
  }

  // ---------------------------------------------------------------- zip files
  // Many players pick the .zip their Emerald came in. This reads the zip's entry list (the central
  // directory at its end, which also covers zips that write sizes after the data, bit 3), finds the
  // game inside and unpacks it with the browser's own DecompressionStream. Nothing is uploaded.
  var MAX_UNZIP = 64 * 1024 * 1024;

  function name(bytes, at, len) {
    var s = '';
    for (var i = 0; i < len; i++) s += String.fromCharCode(bytes[at + i]);
    return s;
  }

  function zipEntries(zip) {
    var n = zip.length, eocd = -1, out = [], i, p;
    for (i = n - 22; i >= Math.max(0, n - 65557); i--) if (u32(zip, i) === 0x06054b50) { eocd = i; break; }
    if (eocd >= 0) {
      var count = u16(zip, eocd + 10);
      p = u32(zip, eocd + 16);
      for (i = 0; i < count && p + 46 <= n && u32(zip, p) === 0x02014b50; i++) {
        var nl = u16(zip, p + 28), xl = u16(zip, p + 30), cl = u16(zip, p + 32);
        out.push({ flags: u16(zip, p + 8), method: u16(zip, p + 10), csize: u32(zip, p + 20),
          usize: u32(zip, p + 24), local: u32(zip, p + 42), name: name(zip, p + 46, nl) });
        p += 46 + nl + xl + cl;
      }
      if (out.length) return out;
    }
    // No usable central directory: walk the local headers (sizes must be in them).
    for (p = 0; p + 30 <= n && u32(zip, p) === 0x04034b50;) {
      var e = { flags: u16(zip, p + 6), method: u16(zip, p + 8), csize: u32(zip, p + 18), usize: u32(zip, p + 22),
        local: p, name: name(zip, p + 30, u16(zip, p + 26)) };
      if ((e.flags & 8) && !e.csize) break;
      out.push(e);
      p += 30 + u16(zip, p + 26) + u16(zip, p + 28) + e.csize;
    }
    return out;
  }

  function inflateRaw(data) {
    var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    var reader = stream.getReader(), parts = [], got = 0;
    function pump() {
      return reader.read().then(function (r) {
        if (r.done) {
          var all = new Uint8Array(got), at = 0;
          parts.forEach(function (x) { all.set(x, at); at += x.length; });
          return all;
        }
        got += r.value.length;
        if (got > MAX_UNZIP) { reader.cancel(); throw fail('zip', 'too big'); }
        parts.push(r.value);
        return pump();
      });
    }
    return pump();
  }

  // Resolves to { ok: true, rom, name } with the game inside, or { ok: false, code }:
  // 'bps-file' when the zip holds the Fantasma patch, 'zip' when it cannot be opened here.
  function unzipRom(zip) {
    var entries;
    try { entries = zipEntries(zip); } catch (e) { entries = []; }
    var files = entries.filter(function (e) { return !/\/$/.test(e.name); });
    var lower = function (e) { return e.name.toLowerCase(); };
    var pick = files.filter(function (e) { return /\.gba$/.test(lower(e)); })[0]
      || files.filter(function (e) { return e.usize === 16777216; })[0];
    if (!pick && files.some(function (e) { return /\.bps$/.test(lower(e)); })) return Promise.resolve({ ok: false, code: 'bps-file' });
    if (!pick) {
      files.filter(function (e) { return !/readme|\.txt$|\.nfo$|\.url$|\.html?$/.test(lower(e)) && e.usize <= MAX_UNZIP; })
        .forEach(function (e) { if (!pick || e.usize > pick.usize) pick = e; });
    }
    if (!pick || !pick.csize || !pick.usize || (pick.flags & 1) || pick.local + 30 > zip.length || u32(zip, pick.local) !== 0x04034b50)
      return Promise.resolve({ ok: false, code: 'zip' });
    var start = pick.local + 30 + u16(zip, pick.local + 26) + u16(zip, pick.local + 28);
    var data = zip.subarray(start, start + pick.csize);
    if (data.length !== pick.csize) return Promise.resolve({ ok: false, code: 'zip' });
    var got;
    if (pick.method === 0) got = Promise.resolve(data.slice());
    else if (pick.method === 8 && typeof DecompressionStream === 'function' && typeof Blob === 'function') got = inflateRaw(data);
    else return Promise.resolve({ ok: false, code: 'zip' });
    return got.then(function (rom) {
      if (ascii(rom, 0, 4) === 'BPS1') return { ok: false, code: 'bps-file' };
      return { ok: true, rom: rom, name: pick.name };
    }, function () { return { ok: false, code: 'zip' }; });
  }

  var api = { crc32: crc32, readPatch: readPatch, apply: apply, checkRom: checkRom, unzipRom: unzipRom };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FantasmaBPS = api;
})(this);
