/* v5 · 墨绿卡片版 交互脚本 */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 1. 首屏幻灯（进度条） ---------------- */
  function initHero() {
    var hero = document.querySelector('.hv');
    if (!hero) return;
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hv-slide'));
    var shots = Array.prototype.slice.call(hero.querySelectorAll('.hv-shot'));
    var bars = Array.prototype.slice.call(hero.querySelectorAll('.hv-bar'));
    var counter = hero.querySelector('.hv-count b');
    var n = Math.max(slides.length, shots.length);
    if (!n) return;

    var idx = 0;
    var timer = null;
    var DUR = 7000;

    function paint(i) {
      idx = (i + n) % n;
      slides.forEach(function (el, k) { el.classList.toggle('is-on', k === idx); });
      shots.forEach(function (el, k) { el.classList.toggle('is-on', k === idx); });
      bars.forEach(function (el, k) {
        el.classList.remove('is-on');
        el.classList.toggle('is-done', k < idx);
        el.setAttribute('aria-selected', k === idx ? 'true' : 'false');
        var fill = el.querySelector('i');
        if (fill) fill.style.animation = 'none';
        if (k === idx) {
          /* 重新触发进度动画 */
          void el.offsetWidth;
          el.classList.add('is-on');
          if (fill) fill.style.animation = '';
        }
      });
      if (counter) counter.textContent = ('0' + (idx + 1)).slice(-2);
    }

    function play() {
      if (reduce) return;
      stop();
      timer = window.setInterval(function () { paint(idx + 1); }, DUR);
    }
    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }

    bars.forEach(function (b, k) {
      b.addEventListener('click', function () { paint(k); play(); });
    });
    hero.querySelectorAll('[data-hero]').forEach(function (b) {
      b.addEventListener('click', function () {
        paint(idx + (b.getAttribute('data-hero') === 'next' ? 1 : -1));
        play();
      });
    });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else play();
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && /input|textarea|select/i.test(t.tagName)) return;
      if (e.key === 'ArrowLeft') { paint(idx - 1); play(); }
      if (e.key === 'ArrowRight') { paint(idx + 1); play(); }
    });

    var x0 = null;
    hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { paint(idx + (dx < 0 ? 1 : -1)); play(); }
      x0 = null;
    }, { passive: true });

    paint(0);
    play();
  }
  initHero();

  /* ---------------- 2. 表单校验 ---------------- */
  function bindForm(form, okText) {
    var msg = form.querySelector('.qmsg, .pform-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var tel = form.querySelector('[name="tel"]');
      var bad = null;
      if (name && name.value.trim().length < 2) bad = '请填写您的称呼（至少 2 个字）';
      if (!bad && tel && !/^1[3-9]\d{9}$|^0\d{2,3}-?\d{7,8}$/.test(tel.value.trim())) {
        bad = '请填写有效的联系电话';
      }
      if (bad) {
        if (msg) { msg.textContent = bad; msg.style.color = '#F3C9A0'; }
        (name && name.value.trim().length < 2 ? name : tel).focus();
        return;
      }
      if (msg) {
        msg.style.color = '';
        msg.textContent = okText || '已收到，坐席会在 30 分钟内与您联系（工作时间 9:00–18:00）。';
      }
      form.reset();
    });
  }
  document.querySelectorAll('.qform').forEach(function (f) { bindForm(f); });
  document.querySelectorAll('.pform').forEach(function (f) { bindForm(f); });

  /* ---------------- 3. 进场动画 ---------------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- 4. 返回顶部 ---------------- */
  var top = document.querySelector('.gotop');
  if (top) {
    var onScroll = function () { top.classList.toggle('is-on', window.scrollY > 620); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
