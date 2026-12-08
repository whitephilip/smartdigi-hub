  <script>
  (() => {
    'use strict';

    const SUPABASE_URL = 'https://deblpnvjgzmfsgcqrwnh.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_-jAmGuSpEy5ItqVl0Jg70w_tDniWM0p';
    const STORAGE_BUCKET = 'smartdigi-media';
    const ADMIN_EMAIL = 'smartdigih@gmail.com';
    const WA_NUMBER = '2349064050288';

    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const $  = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const store = {
      get: (k, d) => { try { const v = JSON.parse(localStorage.getItem('sdh_' + k)); return v ?? d; } catch { return d; } },
      set: (k, v) => localStorage.setItem('sdh_' + k, JSON.stringify(v))
    };

    const toast = (msg) => {
      const t = $('#toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(t._h);
      t._h = setTimeout(() => t.classList.remove('show'), 3200);
    };

    /* ---------- Supabase Storage Upload Helper ---------- */
    const uploadToStorage = async (file, folder, maxMB = 5) => {
      if (!file) return '';
      if (file.size > maxMB * 1024 * 1024) {
        throw new Error(`File exceeds ${maxMB}MB limit.`);
      }
      const cleanExt = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
      const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${cleanExt}`;

      const { error: uploadError } = await sb.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, { cacheControl: '3600', upsert: false, contentType: file.type });

      if (uploadError) throw uploadError;

      const { data } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
      return data.publicUrl;
    };

    /* ---------- Preloader ---------- */
    window.addEventListener('load', () => setTimeout(() => $('#preloader').classList.add('done'), 500));
    setTimeout(() => $('#preloader').classList.add('done'), 4000);

    /* ---------- Theme toggle ---------- */
    const root = document.documentElement;
    const savedTheme = store.get('theme', null);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const setTheme = (t) => {
      root.dataset.theme = t;
      store.set('theme', t);
      $('#iconMoon').style.display = t === 'light' ? '' : 'none';
      $('#iconSun').style.display  = t === 'dark'  ? '' : 'none';
      $('#themeToggle').setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#071226' : '#071b49');
    };
    setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
    $('#themeToggle').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

    /* ---------- Mobile menu ---------- */
    const menuBtn = $('#menuBtn'), navLinks = $('#navLinks');
    const setMenu = (open) => {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '×' : '☰';
    };
    menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    $$('a', navLinks).forEach(a => a.addEventListener('click', () => setMenu(false)));

    /* ---------- Scroll & Navbar ---------- */
    const header = $('#header'), progress = $('#progress');
    const sections = $$('main section[id]');
    const navAnchors = $$('.nav-links a[href^="#"]');
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      progress.style.width = (total > 0 ? (doc.scrollTop / total) * 100 : 0) + '%';
      const y = doc.scrollTop + 140;
      let current = sections.length ? sections[0].id : null;
      for (const s of sections) if (s.offsetTop <= y) current = s.id;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    }, { passive: true });

    /* ---------- FAQ Accordion ---------- */
    $$('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const panel = item.querySelector('.faq-a');
        const isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        panel.style.maxHeight = isOpen ? panel.scrollHeight + 'px' : '0px';
      });
    });

    /* ---------- Reveal & Counters ---------- */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(el => io.observe(el));
    } else reveals.forEach(el => el.classList.add('visible'));

    $$('[data-count]').forEach(el => {
      const target = +el.dataset.count;
      let ran = false;
      new IntersectionObserver(es => {
        if (es[0].isIntersecting && !ran) {
          ran = true;
          const t0 = performance.now();
          const step = (t) => {
            const p = Math.min((t - t0) / 1400, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? '+' : '');
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      }, { threshold: .6 }).observe(el);
    });

    /* ---------- Portfolio filter ---------- */
    $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      $$('.work').forEach(w => w.classList.toggle('hide', f !== 'all' && w.dataset.cat !== f));
    }));

    /* ---------- Quote calculator ---------- */
    const fmt = n => '\u20A6' + Math.round(n).toLocaleString('en-NG');
    const calc = () => {
      const base = +$('#calcService').value;
      const qty = +$('#calcQty').value;
      const speed = +$('#calcSpeed').value;
      $('#qtyVal').textContent = qty + (qty === 1 ? ' item' : ' items');
      const extras = $$('.calc-extra').filter(c => c.checked);
      const extrasSum = extras.reduce((s, c) => s + +c.value, 0);
      const scopeCost = base + (qty - 1) * base * .55;
      const total = (scopeCost + extrasSum) * speed;
      $('#calcTotal').innerHTML = fmt(total * .9) + ' <small>\u2013 ' + fmt(total * 1.1) + '</small>';
      $('#calcLines').innerHTML = [
        ['Base service', fmt(base)],
        ['Scope \u00D7 ' + qty, fmt(scopeCost)],
        ...extras.map(c => [c.dataset.label, fmt(+c.value)]),
        ...(speed > 1 ? [['Express delivery', '+30%']] : [])
      ].map(l => '<li><span>' + esc(l[0]) + '</span><span>' + esc(l[1]) + '</span></li>').join('');
      return { total, service: $('#calcService').selectedOptions[0].textContent.split(' — ')[0], qty, extras: extras.map(c => c.dataset.label), speed: speed > 1 ? 'Express' : 'Standard' };
    };
    ['calcService', 'calcQty', 'calcSpeed'].forEach(id => $('#' + id).addEventListener('input', calc));
    $$('.calc-extra').forEach(c => c.addEventListener('change', calc));
    calc();

    $('#sendQuoteBtn').addEventListener('click', async () => {
      const q = calc();
      const msg = 'Hello SMARTDIGI HUB! I used your quote calculator:\n\n'
        + '• Service: ' + q.service + '\n• Scope: ' + q.qty + ' item(s)\n'
        + (q.extras.length ? '• Extras: ' + q.extras.join(', ') + '\n' : '')
        + '• Turnaround: ' + q.speed + '\n• Estimated range: ' + fmt(q.total * .9) + ' – ' + fmt(q.total * 1.1) + '\n\nPlease confirm my final quote.';
      await sb.rpc('increment_metric', { metric_key: 'quotes' });
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      toast('Opening WhatsApp with your quote…');
    });

    /* ---------- Live Reviews & Testimonials Slider ---------- */
    let reviewsCache = [];
    const track = $('#testiTrack'), dotsWrap = $('#testiDots');
    let idx = 0;
    const perView = () => window.innerWidth >= 820 ? 2 : 1;
    const pages = () => Math.max(1, Math.ceil(reviewsCache.length / perView()));

    const slide = () => {
      idx = ((idx % pages()) + pages()) % pages();
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      $$('.dot', dotsWrap).forEach((d, i) => d.classList.toggle('active', i === idx));
    };

    const renderDots = () => {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < pages(); i++) {
        const d = document.createElement('button');
        d.className = 'dot' + (i === idx ? ' active' : '');
        d.addEventListener('click', () => { idx = i; slide(); });
        dotsWrap.appendChild(d);
      }
    };

    const renderReviews = () => {
      const avg = reviewsCache.length
        ? (reviewsCache.reduce((sum, r) => sum + Number(r.stars || 5), 0) / reviewsCache.length).toFixed(1)
        : '5.0';
      $('#avgRatingText').textContent = avg;
      $('#reviewCountText').textContent = reviewsCache.length;

      track.innerHTML = reviewsCache.map(r => {
        const stars = Math.min(5, Math.max(1, Number(r.stars) || 5));
        const starStr = '★'.repeat(stars) + '☆'.repeat(5 - stars);
        const initials = String(r.name || 'SD').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const avatarHTML = r.avatar
          ? `<img class="avatar" src="${esc(r.avatar)}" alt="${esc(r.name)}" loading="lazy">`
          : `<div class="avatar-initials" aria-hidden="true">${esc(initials)}</div>`;
        return `
          <div class="testi-card">
            <div class="testi-inner">
              <div>
                <div class="testi-top">
                  <div class="stars">${starStr}</div>
                  <span class="review-date">${esc(r.date_label || 'Verified')}</span>
                </div>
                <blockquote>"${esc(r.text)}"</blockquote>
              </div>
              <div class="testi-person">
                ${avatarHTML}
                <div><b>${esc(r.name)}</b><span>${esc(r.role)}</span></div>
              </div>
            </div>
          </div>`;
      }).join('');
      renderDots();
      slide();
    };

    const loadReviews = async () => {
      const { data, error } = await sb.from('reviews').select('*').order('created_at', { ascending: false });
      if (!error && data) {
        reviewsCache = data;
        renderReviews();
      }
    };

    $('#testiPrev').addEventListener('click', () => { idx--; slide(); });
    $('#testiNext').addEventListener('click', () => { idx++; slide(); });

    const reviewModal = $('#reviewModal');
    $('#openReviewBtn').addEventListener('click', () => reviewModal.classList.add('open'));
    $('#reviewClose').addEventListener('click', () => reviewModal.classList.remove('open'));

    const starBtns = $$('.star-btn');
    starBtns.forEach(btn => btn.addEventListener('click', () => {
      const val = +btn.dataset.val;
      $('#rStars').value = val;
      starBtns.forEach(b => b.classList.toggle('active', +b.dataset.val <= val));
    }));

    $('#reviewForm').addEventListener('submit', async e => {
      e.preventDefault();
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const name = $('#rName').value.trim();
      const role = $('#rRole').value.trim();
      const text = $('#rText').value.trim();
      const avatarFile = $('#rAvatarFile')?.files?.[0];
      let avatar = $('#rAvatar').value.trim();
      const stars = +$('#rStars').value || 5;

      if (!name || !role || !text) { toast('Please fill in required fields.'); return; }

      submitBtn.disabled = true;
      submitBtn.textContent = avatarFile ? 'Uploading photo…' : 'Publishing…';

      try {
        if (avatarFile) {
          avatar = await uploadToStorage(avatarFile, 'avatars', 3);
        }

        const { error } = await sb.from('reviews').insert([{
          name, role, stars, text, avatar,
          date_label: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        }]);
        if (error) throw error;

        reviewModal.classList.remove('open');
        e.target.reset();
        await loadReviews();
        toast('Review published live!');
      } catch (err) {
        toast('Error: ' + (err.message || 'Could not publish review.'));
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publish Live Review →';
      }
    });

    /* ---------- Blog & Media Feed ---------- */
    let postsCache = [];
    let commentsByPost = {};

    const renderBlog = () => {
      $('#blogFeed').innerHTML = postsCache.map(p => {
        const postComments = commentsByPost[p.id] || [];
        return `
          <article class="post reveal visible" data-post-id="${esc(p.id)}">
            <div class="post-thumb">
              ${p.media_type === 'video'
                ? `<video src="${esc(p.media_url)}" controls playsinline></video>`
                : `<img src="${esc(p.media_url)}" alt="${esc(p.title)}" loading="lazy">`}
            </div>
            <div class="post-body">
              <div class="post-meta"><span>Media Post</span><span>• Live</span></div>
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.content)}</p>
              <div class="post-actions">
                <button type="button" class="like-btn" data-id="${esc(p.id)}">❤️ <span>${Number(p.likes || 0)}</span> Likes</button>
                <span>💬 ${postComments.length} Comments</span>
              </div>
              <div class="comment-box">
                ${postComments.map(c => `<small><b>${esc(c.user_name)}:</b> ${esc(c.comment_text)}</small><br>`).join('')}
                <input type="text" class="comment-input" data-id="${esc(p.id)}" placeholder="Add a comment... (Press Enter)">
              </div>
            </div>
          </article>`;
      }).join('');

      $$('.like-btn', $('#blogFeed')).forEach(btn => {
        btn.addEventListener('click', async () => {
          const postId = btn.dataset.id;
          const { data: updatedLikes, error } = await sb.rpc('increment_post_likes', { target_post_id: postId });
          if (!error) {
            const target = postsCache.find(x => x.id === postId);
            if (target) target.likes = updatedLikes ?? (target.likes + 1);
            renderBlog();
          }
        });
      });

      $$('.comment-input', $('#blogFeed')).forEach(input => {
        input.addEventListener('keydown', async (ev) => {
          if (ev.key !== 'Enter') return;
          const text = input.value.trim();
          if (!text) return;
          const name = (prompt('Enter your name for the comment:') || 'Visitor').trim().slice(0, 60);
          const postId = input.dataset.id;
          const { error } = await sb.from('blog_comments').insert([{
            post_id: postId, user_name: name || 'Visitor', comment_text: text
          }]);
          if (!error) {
            input.value = '';
            await loadBlog();
            toast('Comment saved!');
          } else {
            toast('Could not save comment.');
          }
        });
      });
    };

    const loadBlog = async () => {
      const [{ data: posts }, { data: comments }] = await Promise.all([
        sb.from('blog_posts').select('*').order('created_at', { ascending: false }),
        sb.from('blog_comments').select('*').order('created_at', { ascending: true })
      ]);
      postsCache = posts || [];
      commentsByPost = {};
      (comments || []).forEach(c => {
        if (!commentsByPost[c.post_id]) commentsByPost[c.post_id] = [];
        commentsByPost[c.post_id].push(c);
      });
      renderBlog();
    };

    /* ---------- Supabase Auth Admin Security ---------- */
    const authModal = $('#authModal'), adminModal = $('#adminModal');
    let currentSession = null;

    const isAuthorizedAdmin = (session) => session?.user?.email?.toLowerCase() === ADMIN_EMAIL;

    const updateAdminUI = () => {
      if (isAuthorizedAdmin(currentSession)) {
        $('#openAuthBtn').textContent = 'Admin Active';
        $('#openAdminBtn').style.display = 'inline-flex';
      } else {
        $('#openAuthBtn').textContent = '🔐 Login';
        $('#openAdminBtn').style.display = 'none';
      }
    };

    sb.auth.getSession().then(({ data }) => {
      currentSession = data.session;
      updateAdminUI();
    });

    sb.auth.onAuthStateChange((_event, session) => {
      currentSession = session;
      updateAdminUI();
    });

    $('#openAuthBtn').addEventListener('click', () => {
      if (isAuthorizedAdmin(currentSession)) openAdminDashboard();
      else authModal.classList.add('open');
    });
    $('#authClose').addEventListener('click', () => authModal.classList.remove('open'));
    $('#openAdminBtn').addEventListener('click', () => openAdminDashboard());

    $('#authForm').addEventListener('submit', async e => {
      e.preventDefault();
      const email = $('#authEmail').value.trim().toLowerCase();
      const password = $('#authPass').value;

      if (email !== ADMIN_EMAIL) {
        alert('🚨 UNAUTHORIZED ACCESS ALERT: Only ' + ADMIN_EMAIL + ' is permitted to manage this platform.');
        authModal.classList.remove('open');
        return;
      }

      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !isAuthorizedAdmin(data.session)) {
        toast('Invalid admin credentials.');
        return;
      }

      currentSession = data.session;
      updateAdminUI();
      authModal.classList.remove('open');
      e.target.reset();
      toast('✅ Signed in as administrator!');
      openAdminDashboard();
    });

    /* ---------- Admin Dashboard ---------- */
    const openAdminDashboard = async () => {
      if (!isAuthorizedAdmin(currentSession)) {
        authModal.classList.add('open');
        return;
      }

      const [{ data: metrics }, { data: enquiries }] = await Promise.all([
        sb.from('site_metrics').select('*'),
        sb.from('enquiries').select('*').order('created_at', { ascending: false })
      ]);

      const metricMap = Object.fromEntries((metrics || []).map(m => [m.key, m.count]));
      $('#statVisitors').textContent = metricMap.visitors ?? 0;
      $('#statEnquiries').textContent = (enquiries || []).length;
      $('#statQuotes').textContent = metricMap.quotes ?? 0;
      $('#statReviews').textContent = reviewsCache.length;

      $('#enquiryList').innerHTML = (enquiries && enquiries.length)
        ? enquiries.map(en => `<div class="enquiry-item"><div><b>${esc(en.name)}</b> <span style="color:var(--muted)">(${esc(en.service)})</span><small>${new Date(en.created_at).toLocaleString()} • ${esc(en.phone)}</small><p>${esc(en.message)}</p></div></div>`).join('')
        : '<div class="admin-empty">No enquiries yet.</div>';

      $('#adminReviewList').innerHTML = reviewsCache.length
        ? reviewsCache.map(r => `<div class="enquiry-item"><div><b>${esc(r.name)}</b> <span style="color:#f5b301">${'★'.repeat(Number(r.stars) || 5)}</span><small>${esc(r.role)}</small><p>${esc(r.text)}</p></div><button type="button" class="btn btn-danger btn-sm del-rev-btn" data-id="${esc(r.id)}">Delete</button></div>`).join('')
        : '<div class="admin-empty">No reviews in database.</div>';

      $$('.del-rev-btn', $('#adminReviewList')).forEach(btn => {
        btn.addEventListener('click', async () => {
          const { error } = await sb.from('reviews').delete().eq('id', btn.dataset.id);
          if (!error) {
            await loadReviews();
            await openAdminDashboard();
            toast('Review deleted.');
          }
        });
      });

      adminModal.classList.add('open');
    };

    $('#adminLink').addEventListener('click', openAdminDashboard);
    $('#adminClose').addEventListener('click', () => adminModal.classList.remove('open'));
    $('#adminClose2').addEventListener('click', () => adminModal.classList.remove('open'));

    $('#adminSignOut').addEventListener('click', async () => {
      await sb.auth.signOut();
      currentSession = null;
      updateAdminUI();
      adminModal.classList.remove('open');
      toast('Signed out.');
    });

    $('#adminBlogPostForm').addEventListener('submit', async e => {
      e.preventDefault();
      if (!isAuthorizedAdmin(currentSession)) {
        toast('Admin login required.');
        return;
      }

      const submitBtn = e.target.querySelector('button[type="submit"]');
      const title = $('#bpTitle').value.trim();
      const content = $('#bpContent').value.trim();
      const mediaFile = $('#bpMediaFile')?.files?.[0];
      let mediaUrl = $('#bpMedia').value.trim();
      let mediaType = $('#bpMediaType').value;

      if (!title || !content || (!mediaFile && !mediaUrl)) {
        toast('Provide a title, content, and either a file upload or URL.');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = mediaFile ? 'Uploading media…' : 'Publishing…';

      try {
        if (mediaFile) {
          mediaType = mediaFile.type.startsWith('video/') ? 'video' : 'image';
          mediaUrl = await uploadToStorage(mediaFile, 'blog', 25);
        }

        const { error } = await sb.from('blog_posts').insert([{
          title, content, media_url: mediaUrl, media_type: mediaType
        }]);
        if (error) throw error;

        e.target.reset();
        await loadBlog();
        toast('🚀 Media blog post uploaded & published!');
      } catch (err) {
        toast('Upload/publish failed: ' + (err.message || 'Unknown error'));
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publish Post Live';
      }
    });

    $('#clearEnquiries').addEventListener('click', async () => {
      if (!isAuthorizedAdmin(currentSession)) return;
      if (!confirm('Delete all stored enquiries from Supabase?')) return;
      const { error } = await sb.from('enquiries').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (!error) {
        await openAdminDashboard();
        toast('Enquiries cleared.');
      }
    });

    /* ---------- Enquiry Form ---------- */
    $('#enquiryForm').addEventListener('submit', async e => {
      e.preventDefault();
      const f = id => $('#' + id).value.trim();
      if (!f('fName') || !f('fPhone') || !f('fService') || !f('fMsg')) { toast('Please fill in all fields.'); return; }

      const enquiry = { name: f('fName'), phone: f('fPhone'), service: f('fService'), message: f('fMsg') };
      const { error } = await sb.from('enquiries').insert([enquiry]);
      if (error) { toast('Could not save enquiry: ' + error.message); return; }

      const msg = `Hello SMARTDIGI HUB! Enquiry from ${enquiry.name} (${enquiry.service}): ${enquiry.message}`;
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      toast('Enquiry saved & opening WhatsApp…');
      e.target.reset();
    });

    /* ---------- Initial Load ---------- */
    sb.rpc('increment_metric', { metric_key: 'visitors' });
    loadReviews();
    loadBlog();
    $('#year').textContent = new Date().getFullYear();
  })();
