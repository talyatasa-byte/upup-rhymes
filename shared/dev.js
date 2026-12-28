/* editing mode: add ?dev to the address. It shows the jump buttons, the end-screen editor
   and the style pickers, and lets a click on a word count as saying it. Games inside the site follow the site. */
(function(){ let on = false;
  try { const q = new URLSearchParams(location.search);
    /* only while ?dev is in the address: the plain link is always the clean site */
    on = (q.has('dev') && q.get('dev') !== '0') || (parent !== window && parent.document.documentElement.classList.contains('dev')); } catch(e) {}
  document.documentElement.classList.toggle('dev', on); window.DEV = on; })();
