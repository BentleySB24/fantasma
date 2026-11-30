/* The patcher page: pick a ROM, check it, fetch the patch, apply it, hand the game back.
   The release it patches to is in release.json, written by tools/new_release.py --bps. */
(function () {
  'use strict';
  var B = window.FantasmaBPS;
  var $ = function (id) { return document.getElementById(id); };
  var input = $('rom'), choose = $('choose'), save = $('save'), msg = $('msg'), bar = $('progress'),
    check = $('check'), box = $('box');
  var rel = null, patchBytes = null, busy = false, saveUrl = null;

  function say(text, kind) {
    msg.textContent = text;
    msg.dataset.kind = kind || '';
  }
  function step(id, state) { $(id).dataset.state = state; }
  function hex(n) { return ('0000000' + n.toString(16).toUpperCase()).slice(-8); }
  function mb(n) { return Math.round(n / 1e6); }
  function later(fn) { return new Promise(function (ok) { setTimeout(function () { ok(fn()); }, 30); }); }

  var WRONG = {
    zip: function () { return 'That is a zip file. Open it first, then choose the .gba file inside.'; },
    archive: function () { return 'That is a packed file (.7z or .rar). Unpack it first, then choose the .gba file inside.'; },
    'not-gba': function () { return 'That does not look like a GBA game. Choose your Pokemon Emerald .gba file.'; },
    'other-game': function (r) { return 'That is ' + r.game + '. Fantasma needs Pokemon Emerald.'; },
    'emerald-language': function (r) { return 'That is the ' + r.game + ' Pokemon Emerald. Fantasma needs the English (USA/Europe) version.'; },
    already: function () { return 'That game is already Fantasma ' + rel.name + '. You can play it as it is.'; },
    'old-fantasma': function () { return 'That is an older or changed Fantasma. Choose your clean Pokemon Emerald instead. Your save works with the new version.'; },
    changed: function () { return 'That is English Pokemon Emerald, but it has been changed: a hack, a patched copy or a bad copy. You need a clean, unchanged one.'; }
  };

  function reset() {
    save.hidden = true;
    check.hidden = true;
    bar.hidden = true;
    if (saveUrl) { URL.revokeObjectURL(saveUrl); saveUrl = null; }
    step('st-rom', 'now'); step('st-patch', 'later'); step('st-save', 'later');
  }

  function getPatch() {
    if (patchBytes) return Promise.resolve(patchBytes);
    bar.hidden = false; bar.value = 0;
    say('Downloading the patch, 0 of ' + mb(rel.size) + ' MB.');
    return fetch(rel.file).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      if (!res.body || !res.body.getReader) return res.arrayBuffer().then(function (b) { return new Uint8Array(b); });
      var reader = res.body.getReader(), parts = [], got = 0;
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) {
            var all = new Uint8Array(got), at = 0;
            parts.forEach(function (p) { all.set(p, at); at += p.length; });
            return all;
          }
          parts.push(r.value); got += r.value.length;
          bar.value = Math.min(100, got * 100 / rel.size);
          say('Downloading the patch, ' + mb(got) + ' of ' + mb(rel.size) + ' MB.');
          return pump();
        });
      }
      return pump();
    }).then(function (bytes) {
      if (bytes.length !== rel.size) throw new Error('size');
      patchBytes = bytes;
      bar.hidden = true;
      return bytes;
    });
  }

  function run(file) {
    if (busy || !rel) return;
    busy = true; choose.disabled = true;
    reset();
    say('Checking ' + file.name + '.');
    var rom;
    file.arrayBuffer().then(function (buf) {
      rom = new Uint8Array(buf);
      return later(function () { return B.checkRom(rom, rel); });
    }, function () { throw { mine: 'That file could not be opened. Try choosing it again.' }; })
      .then(function (r) {
        if (!r.ok) throw { mine: WRONG[r.code](r) };
        step('st-rom', 'done'); step('st-patch', 'now');
        return getPatch().catch(function () {
          throw { mine: 'The patch could not be downloaded. Check your connection and try again.' };
        });
      })
      .then(function (patch) {
        say('Patching.');
        return later(function () { return B.apply(rom, patch); });
      })
      .then(function (game) {
        step('st-patch', 'done'); step('st-save', 'now');
        saveUrl = URL.createObjectURL(new Blob([game], { type: 'application/octet-stream' }));
        save.href = saveUrl;
        save.download = rel.output;
        save.hidden = false;
        choose.textContent = 'Patch another ROM';
        choose.classList.add('quiet');
        $('drop-hint').hidden = true;
        check.textContent = 'Checked against the release: ' + rel.output + ', CRC32 ' + hex(B.crc32(game)) + '.';
        check.hidden = false;
        say('Done. Your game is ready. Save it, then open it in your emulator.', 'good');
        save.focus();
      })
      .catch(function (e) {
        bar.hidden = true;
        step('st-rom', 'now'); step('st-patch', 'later');
        if (e && e.mine) say(e.mine, 'bad');
        else if (e && e.code === 'bad-result') say('The patch did not come out right, so nothing was saved. Try again. If it keeps happening, ask on Instagram at @fantasmaromhack.', 'bad');
        else say('Something went wrong, so nothing was saved. Try again. If it keeps happening, ask on Instagram at @fantasmaromhack.', 'bad');
      })
      .then(function () { busy = false; choose.disabled = false; input.value = ''; });
  }

  choose.addEventListener('click', function () { input.click(); });
  input.addEventListener('change', function () { if (input.files[0]) run(input.files[0]); });

  // Desktop: drop the file on the box.
  if (window.matchMedia('(hover: hover)').matches) {
    $('drop-hint').hidden = false;
    ['dragenter', 'dragover'].forEach(function (t) {
      box.addEventListener(t, function (e) { e.preventDefault(); box.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      box.addEventListener(t, function () { box.classList.remove('over'); });
    });
    box.addEventListener('drop', function (e) {
      e.preventDefault();
      if (e.dataTransfer.files[0]) run(e.dataTransfer.files[0]);
    });
  }

  fetch('release.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    rel = j;
    rel.sourceCrc = parseInt(j.sourceCrc, 16);
    rel.targetCrc = parseInt(j.targetCrc, 16);
    $('rel-name').textContent = j.name;
    $('rel-size').textContent = mb(j.size);
    choose.disabled = false;
  }).catch(function () {
    say('The patcher could not load. Reload the page, or download the patch from GitHub.', 'bad');
  });
})();
