(() => {
  'use strict';
  const id = 'G-HB218P3LH0';
  const key = 'ohnan-analytics-disabled';
  const disabled = 'ga-disable-' + id;
  const settings = document.querySelector('#analytics-settings');
  let optedOut = false;
  try { optedOut = localStorage.getItem(key) === '1'; } catch {}

  if (settings) {
    const show = () => {
      if (location.hash === '#analytics-settings') settings.open = true;
    };
    show();
    window.addEventListener('hashchange', show);
    const button = settings.querySelector('button');
    button.hidden = false;
    button.textContent = optedOut ? 'このブラウザで計測を再開する' : 'このブラウザで計測を停止する';
    button.onclick = () => {
      try {
        if (optedOut) localStorage.removeItem(key);
        else localStorage.setItem(key, '1');
        window[disabled] = !optedOut;
        location.reload();
      } catch {
        settings.querySelector('[role=status]').textContent = 'ブラウザの保存設定をご確認ください。変更を保存できませんでした。';
      }
    };
  }
  if (location.origin !== 'https://ohnan-allnight.com' || window[disabled] || window.gtag) return;
  window[disabled] = optedOut;
  if (optedOut) return;
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue === '1') window[disabled] = true;
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { window[disabled] = localStorage.getItem(key) === '1'; } catch {}
    }
  });
  // Preserve campaign attribution, without sending arbitrary search text or hash routes.
  const landing = new URL(location.pathname, location.origin);
  const query = new URLSearchParams(location.search);
  for (const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_id','utm_term']) {
    const value = query.get(name);
    if (value && /^[\p{L}\p{N} _.-]{1,100}$/u.test(value)) landing.searchParams.set(name, value);
  }
  let referrer = '';
  if (document.referrer) {
    const ref = new URL(document.referrer);
    referrer = ref.origin === location.origin ? ref.origin + ref.pathname : ref.origin + '/';
  }
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  gtag('js', new Date());
  gtag('config', id, {
    page_location:landing.href, page_referrer:referrer,
    allow_google_signals:false, allow_ad_personalization_signals:false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(tag);
})();
