// Use one image for a diagram or multiple images for a browsable gallery.
// Set repository to a GitHub URL when the source is available.
const projects = [
  {
    id: 'phone-prices',
    title: 'AI Phone Price Prediction',
    description: 'I trained a model on over 1 million real-world data points to estimate a smartphone’s market value in seconds. Buyers and sellers can use that estimate to judge whether a price is fair without visiting multiple shops or comparing conflicting quotes.',
    tools: ['Python', 'Scikit-learn', 'FastAPI', 'JavaScript'],
    repository: 'https://github.com/abdulmoiz051/AI-Powered-Price-Prediction-System',
    images: [
      {
        src: 'image/projects/predict1.jpeg',
        caption: 'Dataset upload',
        alt: 'Phone price prediction app with a drag-and-drop area for a CSV file'
      },
      {
        src: 'image/projects/predict2.jpeg',
        caption: 'Predicted prices',
        alt: 'Results for 1,452 phones with model names, price estimates and a download option'
      },
      {
        src: 'image/projects/predict3.jpeg',
        caption: 'Project overview',
        alt: 'Overview of the price prediction model, its FastAPI service and downloadable results'
      }
    ]
  },
  {
    id: 'video-rag',
    title: 'RAG-Based Video Search',
    description: 'I built this system after spending hours searching through course videos and writing down timestamps by hand. Now I can search for a topic and see the relevant passage from the transcript alongside the exact timestamp in the video.',
    tools: ['Gemini', 'RAG', 'Audio embeddings', 'Vector search'],
    repository: 'https://github.com/abdulmoiz051/RAG-Based-System',
    images: [
      {
        src: 'image/projects/rag.jpeg',
        caption: 'System architecture',
        alt: 'Video audio is split into chunks and indexed. A query retrieves matching audio and transcripts for Gemini to generate a timestamped answer.'
      }
    ]
  }
];

// Resolve each asset once so Home and Work can share the same project data.
for (const project of projects) {
  for (const image of project.images) image.src = new URL(image.src, siteRoot).href;
}

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const expand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>';

function enableNavigation(element, move) {
  element.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  let touchStart;
  element.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!touchStart || element.classList.contains('zoomed')) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });
}

// A native dialog keeps keyboard focus in the viewer and handles Escape.
function openViewer(project, index, onChange) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-labelledby', 'viewer-title');
  viewer.innerHTML = `
    <header>
      <h2 id="viewer-title"></h2>
      <button class="zoom-control" type="button" aria-label="Zoom in">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7"/>
          <path d="m16 16 5 5M7.5 10.5h6"/>
          <path class="plus" d="M10.5 7.5v6"/>
        </svg>
      </button>
      <button class="viewer-close" type="button" aria-label="Close viewer" autofocus>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
      </button>
    </header>
    <div class="viewer-scroll">
      <button class="viewer-zoom" type="button"><img alt=""></button>
    </div>
    <footer>
      <button class="previous" type="button" aria-label="Previous image">${arrow}</button>
      <span aria-live="polite"></span>
      <button class="next" type="button" aria-label="Next image">${arrow}</button>
    </footer>`;
  const { images } = project;
  const scroll = viewer.querySelector('.viewer-scroll');
  const zoom = viewer.querySelector('.viewer-zoom');
  const zoomControl = viewer.querySelector('.zoom-control');
  const image = viewer.querySelector('img');
  const previous = viewer.querySelector('.previous');
  const next = viewer.querySelector('.next');
  viewer.querySelector('h2').textContent = project.title;
  previous.hidden = next.hidden = images.length === 1;

  function setZoom(zoomed) {
    viewer.classList.toggle('zoomed', zoomed);
    const label = zoomed ? 'Zoom out' : 'Zoom in';
    zoomControl.setAttribute('aria-label', label);
    zoomControl.title = label;
    zoom.setAttribute('aria-label', label + '. ' + image.alt);
    scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
    scroll.scrollTop = (scroll.scrollHeight - scroll.clientHeight) / 2;
  }

  function move(offset) {
    index = (index + offset + images.length) % images.length;
    const { src, alt, caption } = images[index];
    image.src = src;
    image.alt = alt;
    const count = images.length > 1 ? (index + 1) + ' / ' + images.length + ' · ' : '';
    viewer.querySelector('footer span').textContent = count + caption;
    setZoom(false);
    onChange(index);
  }

  if (images.length > 1) enableNavigation(viewer, move);
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  zoomControl.onclick = zoom.onclick = () => setZoom(!viewer.classList.contains('zoomed'));
  viewer.querySelector('.viewer-close').onclick = () => viewer.close();
  viewer.onclick = event => {
    if (event.target === viewer || event.target === scroll) viewer.close();
  };
  viewer.addEventListener('close', () => viewer.remove());
  document.body.append(viewer);
  move(0);
  viewer.showModal();
}

function renderGallery(container, project) {
  const { title, images } = project;
  let current = 0;
  container.classList.add('gallery');
  container.setAttribute('role', 'group');
  container.setAttribute('aria-label', title + ' gallery');
  container.innerHTML = `
    <button type="button" class="gallery-stage" aria-haspopup="dialog">
      <img alt="">
      <span class="expand-icon">${expand}</span>
    </button>
    <span class="sr-only" aria-live="polite"></span>`;
  const stage = container.querySelector('.gallery-stage');
  const image = stage.querySelector('img');
  const thumbnails = [];

  function select(index) {
    current = (index + images.length) % images.length;
    const { src, alt, caption } = images[current];
    image.src = src;
    image.alt = alt;
    stage.setAttribute('aria-label', 'Enlarge ' + title + ' – ' + caption);
    container.querySelector('.sr-only').textContent = caption + ', ' + (current + 1) + ' of ' + images.length;
    thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
  }

  if (images.length > 1) {
    const controls = document.createElement('div');
    controls.className = 'gallery-controls';
    controls.innerHTML = `
      <button class="previous" type="button" aria-label="Previous image">${arrow}</button>
      <div class="thumbnails"></div>
      <button class="next" type="button" aria-label="Next image">${arrow}</button>`;
    images.forEach(({ src, caption }, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = caption;
      button.setAttribute('aria-label', 'Show ' + caption);
      button.onclick = () => select(i);
      const thumb = new Image();
      thumb.src = src;
      thumb.alt = '';
      button.append(thumb);
      thumbnails.push(button);
      controls.querySelector('.thumbnails').append(button);
    });
    controls.querySelector('.previous').onclick = () => select(current - 1);
    controls.querySelector('.next').onclick = () => select(current + 1);
    container.append(controls);
    enableNavigation(container, offset => select(current + offset));
  }

  stage.onclick = () => openViewer(project, current, select);
  select(0);
}

function addCard(project, grid) {
  const card = document.getElementById('project-card').content.cloneNode(true);
  card.querySelector('.project').id = project.id;
  card.querySelector('h2').textContent = project.title;
  card.querySelector('.project-description').textContent = project.description;
  renderGallery(card.querySelector('.project-image'), project);

  const tags = card.querySelector('.tags');
  for (const name of project.tools) {
    const tag = document.createElement('li');
    tag.textContent = name;
    tags.append(tag);
  }

  const link = card.querySelector('a');
  if (project.repository) {
    link.href = project.repository;
    link.setAttribute('aria-label', 'View ' + project.title + ' on GitHub (opens in a new tab)');
  } else {
    link.remove();
  }
  grid.append(card);
}

const featured = document.querySelector('[data-featured]');
if (featured) {
  const project = projects.find(item => item.id === featured.dataset.featured);
  if (project) {
    document.querySelector('.frame-heading h2').textContent = project.title;
    renderGallery(featured, project);
  }
}

const grid = document.querySelector('.projects');
if (grid) projects.forEach(project => addCard(project, grid));
