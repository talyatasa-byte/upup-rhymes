/* editing mode: add ?dev to the address (or ?dev=0 to leave it). It shows the jump buttons, the end-screen editor
   and the style pickers, and lets a click on a word count as saying it. Games inside the site follow the site. */
(function(){ let on = false;
  try { const q = new URLSearchParams(location.search);
    if (q.has('dev')) localStorage.setItem('devMode', q.get('dev') === '0' ? '0' : '1');
    on = localStorage.getItem('devMode') === '1' || (parent !== window && parent.document.documentElement.classList.contains('dev')); } catch(e) {}
  document.documentElement.classList.toggle('dev', on); window.DEV = on; })();
