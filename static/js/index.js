window.HELP_IMPROVE_VIDEOJS = false;

// More Works Dropdown Functionality
function toggleMoreWorks() {
    const dropdown = document.getElementById('moreWorksDropdown');
    const button = document.querySelector('.more-works-btn');

    if (!dropdown || !button) return;
    
    if (dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
        button.classList.remove('active');
    } else {
        dropdown.classList.add('show');
        button.classList.add('active');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const container = document.querySelector('.more-works-container');
    const dropdown = document.getElementById('moreWorksDropdown');
    const button = document.querySelector('.more-works-btn');

    if (!container || !dropdown || !button) return;
    
    if (container && !container.contains(event.target)) {
        dropdown.classList.remove('show');
        button.classList.remove('active');
    }
});

// Close dropdown on escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const dropdown = document.getElementById('moreWorksDropdown');
        const button = document.querySelector('.more-works-btn');
        if (!dropdown || !button) return;
        dropdown.classList.remove('show');
        button.classList.remove('active');
    }
});

// Copy BibTeX to clipboard
function copyBibTeX() {
    const bibtexElement = document.getElementById('bibtex-code');
    const button = document.querySelector('.copy-bibtex-btn');
    const copyText = button.querySelector('.copy-text');
    
    if (bibtexElement) {
        navigator.clipboard.writeText(bibtexElement.textContent).then(function() {
            // Success feedback
            button.classList.add('copied');
            copyText.textContent = 'Copied!';

            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        }).catch(function(err) {
            console.error('Failed to copy: ', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = bibtexElement.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            button.classList.add('copied');
            copyText.textContent = 'Copied!';
            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        });
    }
}

// Scroll to top functionality
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide scroll to top button
window.addEventListener('scroll', function() {
    const scrollButton = document.querySelector('.scroll-to-top');
    if (window.pageYOffset > 300) {
        scrollButton.classList.add('visible');
    } else {
        scrollButton.classList.remove('visible');
    }
});

// Video carousel autoplay when in view
function setupVideoCarouselAutoplay() {
    const carouselVideos = document.querySelectorAll('.results-carousel video');
    
    if (carouselVideos.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting) {
                // Video is in view, play it
                video.play().catch(e => {
                    // Autoplay failed, probably due to browser policy
                    console.log('Autoplay prevented:', e);
                });
            } else {
                // Video is out of view, pause it
                video.pause();
            }
        });
    }, {
        threshold: 0.5 // Trigger when 50% of the video is visible
    });
    
    carouselVideos.forEach(video => {
        observer.observe(video);
    });
}

function setupComparisonSliders() {
    const sliders = document.querySelectorAll('.comparison-slider');

    sliders.forEach((slider) => {
        const slides = Array.from(slider.querySelectorAll('.comparison-slide'));
        const dotsContainer = slider.querySelector('.comparison-slider-dots');
        const autoplayMs = Number(slider.dataset.autoplayMs || 4500);

        if (slides.length === 0 || !dotsContainer) return;

        let currentIndex = 0;
        let intervalId = null;

        function renderDots() {
            dotsContainer.innerHTML = '';
            slides.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.setAttribute('aria-label', `Show slide ${index + 1}`);
                if (index === currentIndex) {
                    dot.classList.add('is-active');
                }
                dot.addEventListener('click', () => {
                    currentIndex = index;
                    updateSlides();
                    restartAutoplay();
                });
                dotsContainer.appendChild(dot);
            });
        }

        function updateSlides() {
            slides.forEach((slide, index) => {
                slide.classList.toggle('is-active', index === currentIndex);
            });

            Array.from(dotsContainer.children).forEach((dot, index) => {
                dot.classList.toggle('is-active', index === currentIndex);
            });
        }

        function nextSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            updateSlides();
        }

        function startAutoplay() {
            if (slides.length <= 1) return;
            intervalId = window.setInterval(nextSlide, autoplayMs);
        }

        function stopAutoplay() {
            if (intervalId !== null) {
                window.clearInterval(intervalId);
                intervalId = null;
            }
        }

        function restartAutoplay() {
            stopAutoplay();
            startAutoplay();
        }

        renderDots();
        updateSlides();
        startAutoplay();

        slider.addEventListener('mouseenter', stopAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);
    });
}

// Auto-cycling GT / init / refined widget
function setupMergeDial() {
    const dial = document.querySelector('.merge-dial');
    if (!dial) return;

    const wrap = dial.querySelector('.merge-dial-image-wrap');
    const frames = Array.from(dial.querySelectorAll('.merge-dial-frame'));
    const labels = Array.from(dial.querySelectorAll('.merge-dial-label'));
    const tabs = Array.from(dial.querySelectorAll('.merge-dial-tab'));

    const scenes = {
        figurines: { id: '00005', label: 'Figurines' },
        ramen: { id: '00001', label: 'Ramen' },
        blue_sofa: { id: '00027', label: 'Blue Sofa' },
        teatime: { id: '00000', label: 'Teatime' },
        room: { id: '00007', label: 'Room' },
        snacks: { id: '00019', label: 'Snacks' },
        covered_desk: { id: '00022', label: 'Covered Desk' },
    };

    let index = 0;
    let intervalId = null;
    const cycleMs = 2400;

    function setIndex(next) {
        index = ((next % frames.length) + frames.length) % frames.length;
        frames.forEach((frame, i) => frame.classList.toggle('is-active', i === index));
        labels.forEach((label, i) => label.classList.toggle('is-active', i === index));
    }

    function startCycle() {
        stopCycle();
        intervalId = window.setInterval(() => setIndex(index + 1), cycleMs);
    }

    function stopCycle() {
        if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
        }
    }

    wrap.addEventListener('mouseenter', stopCycle);
    wrap.addEventListener('mouseleave', startCycle);

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const scene = scenes[tab.dataset.scene];
            if (!scene) return;

            tabs.forEach((t) => t.classList.remove('is-active'));
            tab.classList.add('is-active');

            const suffixes = ['gt', 'init', 'refined'];
            frames.forEach((frame, i) => {
                frame.src = `asset/slide/${tab.dataset.scene}/${scene.id}_${suffixes[i]}.png`;
                frame.alt = `${scene.label} ${suffixes[i] === 'gt' ? 'ground truth' : suffixes[i] === 'init' ? 'SAM initial mask' : 'refined mask'}`;
            });
            setIndex(0);
            startCycle();
        });
    });

    setIndex(0);
    startCycle();
}

// Floating section navigator with scrollspy highlighting
function setupSectionNav() {
    const links = Array.from(document.querySelectorAll('.section-nav-link'));
    if (links.length === 0) return;

    const sections = links
        .map((link) => document.getElementById(link.dataset.section))
        .filter(Boolean);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const link = links.find((l) => l.dataset.section === entry.target.id);
                if (!link) return;
                link.classList.toggle('is-active', entry.isIntersecting);
            });
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
}

// Click-to-zoom lightbox for figure images
function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
    if (!lightbox || !lightboxImg || !closeBtn) return;

    function openLightbox(img) {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.lightbox-trigger').forEach((img) => {
        img.addEventListener('click', () => openLightbox(img));
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeLightbox();
    });
}

// Fade-up reveal for content blocks as they scroll into view
function setupScrollReveal() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    if (items.length === 0) return;

    const groupCounts = new Map();
    items.forEach((el) => {
        const parent = el.parentElement;
        const index = groupCounts.get(parent) || 0;
        el.style.transitionDelay = `${Math.min(index, 6) * 80}ms`;
        groupCounts.set(parent, index + 1);
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    items.forEach((el) => observer.observe(el));
}

// Top reading progress bar
function setupReadingProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;

    function update() {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
        bar.style.width = pct + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
}

$(document).ready(function() {
    // Check for click events on the navbar burger icon

    var options = {
		slidesToScroll: 1,
		slidesToShow: 1,
		loop: true,
		infinite: true,
		autoplay: true,
		autoplaySpeed: 5000,
    }

	// Initialize all div with carousel class
    var carousels = bulmaCarousel.attach('.carousel', options);
	
    bulmaSlider.attach();
    
    // Setup video autoplay for carousel
    setupVideoCarouselAutoplay();

    // Setup qualitative comparison sliders
    setupComparisonSliders();

    // Setup interactive init/refined drag-compare widget
    setupMergeDial();

    // Setup floating section navigator
    setupSectionNav();

    // Setup image lightbox
    setupLightbox();

    // Setup scroll-reveal animations
    setupScrollReveal();

    // Setup reading progress bar
    setupReadingProgress();

})

// Result video galleries: scene tabs swap the looping video
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.video-gallery').forEach(function (gallery) {
    var video = gallery.querySelector('.gallery-video');
    gallery.querySelectorAll('.video-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        gallery.querySelectorAll('.video-tab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        video.src = tab.dataset.src;
        video.play().catch(function () {});
      });
    });
  });
});

// Interactive MCM replay ("Watch It Refine"): SAM masks are merged pair by pair in the order MCM chose them.
// Data per scene (asset/refine/<scene>/): labels.png (R = SAM mask index + 1, 0 = no mask),
// merges.json ({num_initial, areas, merges: [{a, b, score, kind}]}), rgb.jpg.
function refinePalette(n) {
    // Same formula as the Python renderer of the static slide images.
    const cols = [];
    for (let i = 0; i < n; i++) {
        const h = (i * 0.618033988749895 + 0.13) % 1;
        const s = 0.5 + 0.35 * ((i * 0.377) % 1);
        const v = 0.78 + 0.18 * ((i * 0.713) % 1);
        const k = (x) => { const t = (x + h * 6) % 6; return v - v * s * Math.max(0, Math.min(t, 4 - t, 1)); };
        cols.push([Math.round(k(5) * 255), Math.round(k(3) * 255), Math.round(k(1) * 255)]);
    }
    return cols;
}

function setupRefineDemo() {
    const demo = document.querySelector('.refine-demo');
    if (!demo) return;

    const REFINE_VERSION = '20261227a';
    const scenes = {
        figurines: { frame: '00005', label: 'Figurines' },
        ramen: { frame: '00001', label: 'Ramen' },
        blue_sofa: { frame: '00027', label: 'Blue Sofa' },
        teatime: { frame: '00000', label: 'Teatime' },
        room: { frame: '00007', label: 'Room' },
        snacks: { frame: '00000', label: 'Snacks' },
        covered_desk: { frame: '00022', label: 'Covered Desk' },
        waldo_kitchen: { label: 'Waldo Kitchen' },
        counter: { label: 'Counter' },
        kitchen: { label: 'Kitchen' },
        bonsai: { label: 'Bonsai' },
        garden: { label: 'Garden' },
        truck: { label: 'Truck' },
        family: { label: 'Family' },
        francis: { label: 'Francis' },
        horse: { label: 'Horse' },
        lighthouse: { label: 'Lighthouse' },
        playground: { label: 'Playground' },
        bear: { label: 'Bear' },
        camping_box: { label: 'Camping Box' },
        dolls: { label: 'Dolls' },
        perfume: { label: 'Perfume' },
    };

    const canvas = demo.querySelector('.refine-demo-canvas');
    const ctx = canvas.getContext('2d');
    const photo = demo.querySelector('.refine-demo-photo');           // left panel: input view or GT
    const caption = demo.querySelector('.refine-demo-caption');
    const leftBtns = Array.from(demo.querySelectorAll('.refine-demo-view[data-left]'));
    const slider = demo.querySelector('.refine-demo-slider');
    const playBtn = demo.querySelector('.refine-demo-play');
    const status = demo.querySelector('.refine-demo-status');
    const tooltip = demo.querySelector('.refine-demo-tooltip');
    const loading = demo.querySelector('.refine-demo-loading');
    const tabs = Array.from(demo.querySelectorAll('.refine-demo-tab'));
    const viewBtns = Array.from(demo.querySelectorAll('.refine-demo-view[data-view]'));
    let left = 'photo';
    let currentKey = null;

    let data = null;          // merges.json
    let labels = null;        // Int16Array, SAM mask index per pixel (-1 none)
    let unassigned = null;    // Uint8Array, 1 = no SAM mask (filled at the "reveal" step), or null
    let revealed = true;      // uncovered pixels are shown once the fill step is reached
    let regionCount = 0;
    let rgbPixels = null;     // Uint8ClampedArray of the photo
    let palette = [];
    let roots = null;         // SAM mask index -> current region representative
    let memberCount = null;   // representative -> number of SAM masks
    let step = 0;
    let view = 'masks';
    let hoverRoot = -1;
    let flashRoot = -1;
    let timer = null;
    let loadToken = 0;
    let started = false;      // first load done (scroll into view or a tab click)

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    function pixelsOf(img) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0);
        return cx.getImageData(0, 0, c.width, c.height).data;
    }

    function computeState(k) {
        const n = data.num_initial;
        const parent = Array.from({ length: n }, (_, i) => i);
        const area = data.areas.slice();
        const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
        let last = -1;
        let unions = 0;
        revealed = !unassigned;
        for (let i = 0; i < k; i++) {
            const m = data.merges[i];
            if (m.kind === 'reveal') { revealed = true; continue; }
            const ra = find(m.a), rb = find(m.b);
            if (ra === rb) continue;
            const keep = area[ra] >= area[rb] ? ra : rb;   // merged region keeps the larger one's colour
            const drop = keep === ra ? rb : ra;
            parent[drop] = keep;
            area[keep] += area[drop];
            last = keep;
            unions += 1;
        }
        const visible = data.fill && !revealed ? data.fill.num_sam : n;
        regionCount = visible - unions;
        roots = new Int32Array(n);
        memberCount = new Int32Array(n);
        for (let i = 0; i < n; i++) { roots[i] = find(i); memberCount[roots[i]] += 1; }
        flashRoot = last;
    }

    function regionAt(p) {
        if (!revealed && unassigned[p]) return -1;
        const l = labels[p];
        return l < 0 ? -1 : roots[l];
    }

    function draw() {
        if (!data) return;
        const w = data.width, h = data.height;
        const out = ctx.createImageData(w, h);
        const o = out.data;
        const overlay = view === 'overlay';
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const p = y * w + x;
                const r = regionAt(p);
                const q = p * 4;
                let cr = 0, cg = 0, cb = 0;
                if (r >= 0) { const c = palette[r]; cr = c[0]; cg = c[1]; cb = c[2]; }
                if (overlay) {
                    const a = r >= 0 ? 0.55 : 0.0;
                    cr = rgbPixels[q] * (1 - a) + cr * a;
                    cg = rgbPixels[q + 1] * (1 - a) + cg * a;
                    cb = rgbPixels[q + 2] * (1 - a) + cb * a;
                }
                if (hoverRoot >= 0 && r !== hoverRoot) { cr *= 0.35; cg *= 0.35; cb *= 0.35; }
                const edge = (x + 1 < w && regionAt(p + 1) !== r) || (y + 1 < h && regionAt(p + w) !== r);
                if (edge) {
                    const hl = (r === flashRoot && step > 0) || (r === hoverRoot);
                    cr = cg = cb = hl ? 255 : 0;
                }
                o[q] = cr; o[q + 1] = cg; o[q + 2] = cb; o[q + 3] = 255;
            }
        }
        ctx.putImageData(out, 0, 0);
    }

    function updateStatus() {
        const total = data.merges.length;
        let text;
        if (step === 0) {
            const n0 = data.fill ? data.fill.num_sam : data.num_initial;
            text = `SAM initial: ${n0} masks` + (data.fill ? ` · ${(data.fill.unassigned * 100).toFixed(1)}% of pixels unassigned (black)` : '');
        } else {
            const m = data.merges[step - 1];
            let why;
            if (m.kind === 'reveal') {
                why = `fill: ${data.fill.residual.length} uncovered regions (split with SAM point prompts), gaps join the nearest mask`;
            } else if (m.kind === 'fill') {
                why = `uncovered region attached · S(i,j) = ${m.score.toFixed(3)}`;
            } else {
                why = m.kind === 'containment' ? 'containment merge' : `S(i,j) = ${m.score.toFixed(3)}`;
            }
            text = `Step ${step} / ${total} · ${why} · ${regionCount} masks`;
            if (step === total) text += ` (refined; next best pair falls below τ = ${data.threshold})`;
        }
        status.textContent = text;
    }

    function setStep(k) {
        step = Math.max(0, Math.min(k, data.merges.length));
        slider.value = String(step);
        computeState(step);
        updateStatus();
        draw();
    }

    function stop() {
        if (timer !== null) { window.clearInterval(timer); timer = null; }
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        playBtn.setAttribute('aria-label', 'Play');
    }

    function play() {
        if (!data) return;
        if (step >= data.merges.length) setStep(0);
        const total = data.merges.length;
        const interval = Math.max(100, Math.min(600, 10000 / Math.max(total, 1)));   // ~10 s per replay
        timer = window.setInterval(() => {
            if (step >= data.merges.length) { stop(); return; }
            setStep(step + 1);
        }, interval);
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        playBtn.setAttribute('aria-label', 'Pause');
    }

    function setView(v) {
        view = v;
        viewBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.view === v));
        draw();
    }

    function setLeft(which) {
        left = which;
        leftBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.left === which));
        if (!currentKey) return;
        const scene = scenes[currentKey];
        photo.src = which === 'gt' ? `asset/slide/${currentKey}/${scene.frame}_gt.png` : `asset/refine/${currentKey}/rgb.jpg?v=${REFINE_VERSION}`;
        photo.alt = `${scene.label} ${which === 'gt' ? 'ground truth' : 'input view'}`;
    }

    async function loadScene(key) {
        const token = ++loadToken;
        stop();
        const scene = scenes[key];
        const base = `asset/refine/${key}/`;
        const v = `?v=${REFINE_VERSION}`;  // bump when replays change: browsers cache them for 10 min+
        loading.hidden = false;
        loading.textContent = 'Loading…';
        try {
            const [json, labImg, rgbImg] = await Promise.all([
                fetch(base + 'merges.json' + v).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
                loadImage(base + 'labels.png' + v),
                loadImage(base + 'rgb.jpg' + v),
            ]);
            const unImg = json.fill ? await loadImage(base + 'unassigned.png' + v) : null;
            if (token !== loadToken) return;
            data = json;
            unassigned = null;
            if (unImg) {
                const up = pixelsOf(unImg);
                unassigned = new Uint8Array(data.width * data.height);
                for (let i = 0; i < unassigned.length; i++) unassigned[i] = up[i * 4] > 127 ? 1 : 0;
            }
            const lp = pixelsOf(labImg);
            labels = new Int16Array(data.width * data.height);
            for (let i = 0; i < labels.length; i++) labels[i] = lp[i * 4] - 1;
            rgbPixels = pixelsOf(rgbImg);
            palette = refinePalette(data.num_initial);
            canvas.width = data.width;
            canvas.height = data.height;
            currentKey = key;
            setLeft(left);
            const tab = tabs.find((t) => t.dataset.scene === key);
            if (caption) caption.textContent = tab && tab.dataset.caption ? tab.dataset.caption : '';
            slider.max = String(data.merges.length);
            hoverRoot = -1;
            loading.hidden = true;
            setStep(0);
        } catch (err) {
            if (token !== loadToken) return;
            data = null;
            loading.textContent = 'Replay data for this scene is not available yet.';
        }
    }

    slider.addEventListener('input', () => { stop(); setStep(parseInt(slider.value, 10)); });
    playBtn.addEventListener('click', () => (timer === null ? play() : stop()));
    viewBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
    leftBtns.forEach((b) => b.addEventListener('click', () => setLeft(b.dataset.left)));
    tabs.forEach((tab) => tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        started = true;
        loadScene(tab.dataset.scene).then(() => { if (data && currentKey === tab.dataset.scene) play(); });
    }));

    canvas.addEventListener('mousemove', (ev) => {
        if (!data || view === 'gt') return;
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((ev.clientX - rect.left) * data.width / rect.width);
        const y = Math.floor((ev.clientY - rect.top) * data.height / rect.height);
        if (x < 0 || y < 0 || x >= data.width || y >= data.height) return;
        const r = regionAt(y * data.width + x);
        if (r !== hoverRoot) {
            hoverRoot = r;
            draw();
        }
        if (r >= 0) {
            const n = memberCount[r];
            tooltip.textContent = n === 1 ? '1 SAM mask (unchanged)' : `${n} SAM masks merged`;
            tooltip.hidden = false;
            tooltip.style.left = `${ev.clientX - rect.left + 14}px`;
            tooltip.style.top = `${ev.clientY - rect.top + 14}px`;
        } else {
            tooltip.hidden = true;
        }
    });
    canvas.addEventListener('mouseleave', () => {
        tooltip.hidden = true;
        if (hoverRoot !== -1) { hoverRoot = -1; draw(); }
    });

    // Start when the demo first scrolls into view, then autoplay once.
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting && !started) {
                started = true;
                const active = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
                loadScene(active.dataset.scene).then(() => { if (data) play(); });
            }
        });
    }, { threshold: 0.25 });
    io.observe(demo);
}

document.addEventListener('DOMContentLoaded', setupRefineDemo);

// Switch cards: one figure card, several views of the same result (mode buttons).
// The chosen scene is kept when switching between video modes; hidden videos are paused and load lazily.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.switch-card').forEach(function (card) {
    var modeTabs = Array.from(card.querySelectorAll('.mode-tab'));
    var panels = Array.from(card.querySelectorAll('.switch-panel'));
    modeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var current = card.querySelector('.switch-panel.is-active');
        var activeScene = current ? current.querySelector('.video-tab.is-active') : null;
        var sceneKey = activeScene ? activeScene.dataset.scene : null;
        modeTabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        panels.forEach(function (panel) {
          var on = panel.dataset.mode === tab.dataset.mode;
          panel.classList.toggle('is-active', on);
          panel.hidden = !on;
          var video = panel.querySelector('video');
          if (!video) return;
          if (!on) { video.pause(); return; }
          var same = sceneKey ? panel.querySelector('.video-tab[data-scene="' + sceneKey + '"]') : null;
          if (same) { same.click(); return; }  // the gallery handler sets the source and plays
          if (!video.getAttribute('src') && video.dataset.lazySrc) video.src = video.dataset.lazySrc;
          video.play().catch(function () {});
        });
      });
    });
  });
});
