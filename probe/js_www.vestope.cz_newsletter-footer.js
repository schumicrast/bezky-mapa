(() => {
  const footer = document.querySelector('footer');
  if (!footer) return;
  const widget = document.createElement('section');
  widget.className = 'wrap';
  widget.style.cssText = 'margin-block:0 20px;padding-block:16px;border-bottom:1px solid currentColor;grid-column:1/-1;width:100%';
  widget.innerHTML = '<h2 style="margin:0 0 8px;font-size:1.15rem">Novinky z bílé stopy</h2><form method="post" action="/.netlify/functions/newsletter"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end"><label>E-mail<br><input type="email" name="email" autocomplete="email" maxlength="254" required style="padding:9px;color:#21324b;background:#fff;border:1px solid #c7d7ed;border-radius:8px"></label><button class="btn" type="submit">Přihlásit k odběru</button></div><label style="display:block;margin-top:8px"><input type="checkbox" name="consent" required> Chci dostávat novinky od VeStopě.cz. <a href="/pravidla-a-soukromi">Ochrana osobních údajů</a></label><p role="status" style="margin:8px 0 0"></p></form>';
  footer.prepend(widget);
  const form = widget.querySelector('form');
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      const response = await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:form.elements.email.value,consent:form.elements.consent.checked})});
      if (!response.ok) throw Error();
      status.textContent = 'Zkontroluj e-mail. Pokud odběr ještě není potvrzený, přijde ti potvrzovací odkaz.';
      form.reset();
    } catch { status.textContent = 'Přihlášení se nepodařilo. Zkus to později.'; }
    finally {button.disabled = false;}
  });
})();
