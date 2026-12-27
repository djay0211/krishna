(() => {
  const id = 'G-JS2RR7697R';
  if (!/^G-[A-Z0-9]{6,}$/.test(id)) return;
  const key = 'krishna-analytics';
  const bar = document.createElement('aside');
  bar.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:min(440px,90vw);padding:18px;box-sizing:border-box;background:#fffaf2;color:#14243d;border:1px solid #cbb79e;border-radius:12px;box-shadow:0 6px 40px #14243d33;z-index:99999;font:15px/1.5 Arial';
  bar.setAttribute('aria-label','Analytics preferences');
  bar.innerHTML = 'May we use Google Analytics cookies to measure visits and clicks on call, directions and WhatsApp buttons? You can change this in the footer.<br>';
  const button = (parent, label, action) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'font:14px Arial;color:inherit;background:transparent;border:1px solid currentColor;border-radius:25px;margin:8px 8px 0 0;padding:9px 15px;cursor:pointer';
    b.onclick = action;
    parent.append(b);
  };
  let allowed = false;
  try { allowed = localStorage.getItem(key); } catch {}
  const start = () => {
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag('js', new Date());
    tag('config',id,{cookie_domain:location.hostname,page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      const event = a.protocol === 'tel:' ? 'call_click' : a.hostname === 'wa.me' ? 'whatsapp_click' : a.hostname === 'share.google' ? 'directions_click' : null;
      if (event) tag('event', event);
    });
    document.querySelector('#contact form')?.addEventListener('submit', () => tag('event','fitting_whatsapp_open'));
  };
  function choose(choice) {
    bar.remove();
    try { localStorage.setItem(key,choice); } catch {}
    if (choice === 'yes' && allowed !== 'yes') start();
    if (choice === 'no' && allowed === 'yes') {
      window['ga-disable-'+id] = true;
      for(const cookie of ['_ga','_ga_'+id.slice(2)]) document.cookie = cookie+'=; Max-Age=0; Path=/; SameSite=Lax';
      location.reload();
    }
    allowed = choice;
  }
  button(bar,'Allow',()=>choose('yes'));
  button(bar,'Decline',()=>choose('no'));
  button(document.querySelector('footer'),'Cookie settings',()=>document.body.append(bar));
  if (!allowed) document.body.append(bar);
  if (allowed === 'yes') start();
})();
