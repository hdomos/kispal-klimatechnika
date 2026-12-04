// Ajánlatkérő űrlap – Static Forms (https://www.staticforms.dev) + Google reCAPTCHA v2
(function () {
  var form = document.getElementById('ajanlat');
  if (!form || !window.fetch || !window.FormData) return; // JS nélkül a sima űrlapküldés működik

  var status = document.getElementById('ajanlat-uzenet');
  var button = form.querySelector('button[type="submit"]');
  var MAX_PHOTO = 1.5 * 1024 * 1024; // e fölött kicsinyítjük (a szolgáltatás összesen 4,5 MB-ot fogad)

  function say(text, ok) {
    status.textContent = text;
    status.className = 'form__status full ' + (ok ? 'ok' : 'err');
    status.hidden = false;
  }

  // Nagy fotó kicsinyítése a böngészőben, hogy beleférjen a mérethatárba
  function shrink(file) {
    return new Promise(function (resolve) {
      if (!file || !/^image\//.test(file.type) || file.size <= MAX_PHOTO) return resolve(file);
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) {
          resolve(blob ? new File([blob], 'foto.jpg', { type: 'image/jpeg' }) : file);
        }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  function send(data) {
    return fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    status.hidden = true;

    var name = form.elements.name.value.trim();
    var contact = form.elements.elerhetoseg.value.trim();
    var message = form.elements.message.value.trim();
    if (!name || !contact || !message) {
      say('Kérem, adja meg a nevét, az elérhetőségét és egy rövid leírást.', false);
      return;
    }
    var token = window.grecaptcha ? window.grecaptcha.getResponse() : '';
    if (window.grecaptcha && !token) {
      say('Kérem, igazolja, hogy nem robot.', false);
      return;
    }

    button.disabled = true;
    button.textContent = 'Küldés…';

    var fileInput = form.elements.foto;
    var original = fileInput.files && fileInput.files[0];

    shrink(original).then(function (photo) {
      function build(withPhoto) {
        var data = new FormData(form);
        data.delete('foto');
        if (withPhoto && photo) data.append('foto', photo, photo.name || 'foto.jpg');
        if (contact.indexOf('@') > 0) { data.set('email', contact); data.set('replyTo', contact); }
        else { data.set('phone', contact); }
        return data;
      }
      return send(build(true)).then(function (res) {
        if (res.ok || !photo) return { res: res, photoDropped: false };
        // Ha a fotó miatt utasította el a szolgáltatás, fotó nélkül újrapróbáljuk
        return send(build(false)).then(function (res2) { return { res: res2, photoDropped: res2.ok }; });
      });
    }).then(function (out) {
      if (out.res.ok) {
        form.reset();
        if (window.grecaptcha) window.grecaptcha.reset();
        say(out.photoDropped
          ? 'Köszönöm a megkeresését, hamarosan jelentkezem! A fényképet nem sikerült csatolni – kérem, küldje el e-mailben.'
          : 'Köszönöm a megkeresését, hamarosan jelentkezem!', true);
      } else {
        if (window.grecaptcha) window.grecaptcha.reset();
        say('Hiba történt a küldéskor. Kérem, próbálja újra, vagy hívjon a +36 20 524 5010 számon.', false);
      }
    }).catch(function () {
      say('Nem sikerült elküldeni az üzenetet. Kérem, próbálja újra, vagy hívjon a +36 20 524 5010 számon.', false);
    }).then(function () {
      button.disabled = false;
      button.textContent = 'Kérés elküldése';
    });
  });
})();
