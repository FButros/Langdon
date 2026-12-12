(function(){
  var root = document.documentElement;
  var loader = document.getElementById('loader');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var done = false;

  /* ----- Loader: play once, skippable with any click or key ----- */
  function reveal(){
    if (done) return; done = true;
    root.classList.add('is-ready'); try{sessionStorage.setItem('lg-seen','1')}catch(e){}
    if (loader) setTimeout(function(){ loader.hidden = true; }, reduce ? 350 : 1050);
  }
  if (loader && (location.hash || sessionStorage.getItem('lg-seen'))) { loader.hidden = true; reveal(); }
  else if (loader) {
    loader.addEventListener('click', function(e){ if (e.target.closest('a')) reveal(); });
    window.addEventListener('keydown', function(e){ if (e.key === 'Escape') reveal(); });
  } else { reveal(); }

  /* ----- Mobile menu ----- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function setNav(open){
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function(){ setNav(!nav.classList.contains('open')); });
  nav.addEventListener('click', function(e){ if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); }
  });

  /* ----- Services pop-up ----- */
  var modal = document.getElementById('more');
  if (modal) document.querySelectorAll('.more').forEach(function(b){
    b.addEventListener('click', function(){
      var name = b.parentNode.querySelector('strong').textContent;
      document.getElementById('more-t').textContent = name;
      document.getElementById('more-p').innerHTML = b.parentNode.querySelector('template').innerHTML;
      document.getElementById('more-cta').setAttribute('data-interest', name);
      document.getElementById('more-img').src = b.getAttribute('data-img');
      modal.showModal();
    });
  });
  if (modal) modal.addEventListener('click', function(e){ if (e.target === modal || e.target.closest('[data-close]')) modal.close(); });

  if (!document.getElementById('enquiry')) return;

  /* ----- "Enquire" buttons pre-fill the form ----- */
  var interest = document.getElementById('f-interest');
  var status = document.getElementById('status');
  document.querySelectorAll('[data-course],[data-interest]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v = btn.getAttribute('data-course') || btn.getAttribute('data-interest');
      interest.value = v;
      if (btn.hasAttribute('data-interest')) {
        document.querySelector('input[name="enquirer"][value^="Business"]').checked = true;
      }
      status.textContent = 'Enquiring about: ' + v + '.';
      setTimeout(function(){ document.getElementById('f-name').focus({preventScroll:true}); }, reduce ? 0 : 600);
    });
  });

  /* ----- Form ----- */
  var form = document.getElementById('enquiry');
  var messages = {
    'f-name': 'Enter your name so we know who to reply to.',
    'f-email': 'Enter a valid email address, like name@example.com.',
    'f-interest': 'Choose what your enquiry is about.',
    'f-msg': 'Add a short message so we can help.'
  };
  function check(el){
    var err = document.getElementById(el.getAttribute('aria-describedby'));
    var ok = el.checkValidity();
    el.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : messages[el.id];
    return ok;
  }
  form.querySelectorAll('[required]').forEach(function(el){
    el.addEventListener('blur', function(){ if (el.value || el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var firstBad = null;
    form.querySelectorAll('[required]').forEach(function(el){ if (!check(el) && !firstBad) firstBad = el; });
    if (firstBad) { status.textContent = 'Some details are missing. Check the highlighted fields.'; firstBad.focus(); return; }
    if (form.company_website.value) return; /* spam trap */

    var endpoint = form.getAttribute('data-endpoint');
    var button = form.querySelector('button[type="submit"]');
    if (!endpoint) {
      status.textContent = 'Draft site: the form isn\u2019t connected yet. Add your form endpoint in index.html (search FORM_ENDPOINT).';
      return;
    }
    button.disabled = true; status.textContent = 'Sending enquiry\u2026';
    fetch(endpoint, { method:'POST', body:new FormData(form), headers:{ 'Accept':'application/json' } })
      .then(function(r){ if (!r.ok) throw new Error(); form.reset(); status.textContent = 'Enquiry sent. We\u2019ll be in touch.'; })
      .catch(function(){ status.textContent = 'The enquiry didn\u2019t send. Check your connection and try again, or call us.'; })
      .finally(function(){ button.disabled = false; });
  });
})();
