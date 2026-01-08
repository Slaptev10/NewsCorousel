// Базовый список новостей (можно заменить на данные из API)[web:68]
const allNews = [
  {
    id: 1,
    title: "ИИ собирает для вас главные новости за минуту",
    description:
      "Подборка ключевых событий дня в одном свайпе: технологии, экономика, спорт и культура в компактном формате.",
    source: "Tech Daily",
    time: "5 мин назад",
    tag: "tech",
    tagLabel: "технологии",
    url: "#"
  },
  {
    id: 2,
    title: "Какие навыки будут востребованы в 2026 году",
    description:
      "Цифровая грамотность, креативность и умение работать с данными становятся обязательными навыками для специалистов.",
    source: "Market Watch",
    time: "32 мин назад",
    tag: "career",
    tagLabel: "карьера",
    url: "#"
  },
  {
    id: 3,
    title: "Города переходят на умную инфраструктуру",
    description:
      "Сенсоры, бигдата и автоматизация транспорта меняют то, как мы живём в мегаполисах и небольших городах.",
    source: "Urban News",
    time: "1 час назад",
    tag: "city",
    tagLabel: "город",
    url: "#"
  },
  {
    id: 4,
    title: "Создатели игр делятся опытом быстрого прототипирования",
    description:
      "Инди‑разработчики рассказывают, как за несколько дней собирать демо и тестировать идеи с реальными игроками.",
    source: "Game Dev Hub",
    time: "2 часа назад",
    tag: "games",
    tagLabel: "игры",
    url: "#"
  },
  {
    id: 5,
    title: "Ленты новостей становятся персональными",
    description:
      "Рекомендательные системы учитывают интересы, время чтения и даже настроение пользователя, чтобы настроить выдачу.",
    source: "Product Journal",
    time: "3 часа назад",
    tag: "tech",
    tagLabel: "технологии",
    url: "#"
  }
];

let filteredNews = [...allNews];
let currentIndex = 0;
let autoSlideTimer = null;
const AUTO_SLIDE_MS = 7000;

// DOM-элементы
const track = document.getElementById("carousel-track");
const dotsContainer = document.getElementById("dots");
const prevBtn = document.querySelector(".nav-btn--prev");
const nextBtn = document.querySelector(".nav-btn--next");
const chips = document.querySelectorAll(".chip");
const searchInput = document.getElementById("search-input");
const statusCount = document.getElementById("status-count");
const statusFilter = document.getElementById("status-filter");

// Рендер слайдов
function renderSlides() {
  track.innerHTML = "";
  dotsContainer.innerHTML = "";

  if (filteredNews.length === 0) {
    const empty = document.createElement("article");
    empty.className = "slide slide--visible";
    empty.innerHTML = `
      <div class="slide__badge-row">
        <span class="slide__badge">Ничего не найдено</span>
      </div>
      <h2 class="slide__title">По вашему запросу нет новостей</h2>
      <p class="slide__description">
        Попробуйте изменить фильтр по категории или скорректировать текст в поиске.
      </p>
    `;
    track.appendChild(empty);
    return;
  }

  filteredNews.forEach((item, index) => {
    const slide = document.createElement("article");
    slide.className = "slide";

    slide.innerHTML = `
      <div class="slide__badge-row">
        <span class="slide__badge">Тренд • ${index + 1}/${filteredNews.length}</span>
        <button class="slide__tag" data-tag="${item.tag}" type="button">#${item.tagLabel}</button>
      </div>
      <h2 class="slide__title">${item.title}</h2>
      <div class="slide__meta">${item.time}</div>
      <p class="slide__description">${item.description}</p>
      <div class="slide__footer">
        <span class="slide__source">${item.source}</span>
        <a class="slide__link" href="${item.url}" target="_blank" rel="noopener noreferrer">
          Читать полностью →
        </a>
      </div>
    `;

    track.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Перейти к новости ${index + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(index);
      restartAutoSlide();
    });
    dotsContainer.appendChild(dot);
  });

  // Делегирование для клика по тегу
  track.querySelectorAll(".slide__tag").forEach((tagBtn) => {
    tagBtn.addEventListener("click", (e) => {
      const tag = e.currentTarget.dataset.tag;
      applyFilter(tag);
      setActiveChipByTag(tag);
    });
  });

  // Показ первого слайда
  currentIndex = 0;
  updateUI();
  updateStatusBar();
}

// Перейти к слайду
function goToSlide(index) {
  if (filteredNews.length === 0) return;

  const total = filteredNews.length;
  if (index < 0) {
    index = total - 1;
  } else if (index >= total) {
    index = 0;
  }
  currentIndex = index;

  track.style.transform = `translateX(-${currentIndex * 100}%)`;

  // класс видимости для анимации
  const slides = track.querySelectorAll(".slide");
  slides.forEach((slide, i) => {
    slide.classList.toggle("slide--visible", i === currentIndex);
  });

  updateDots();
}

// Обновление точек
function updateDots() {
  const dots = dotsContainer.querySelectorAll(".dot");
  dots.forEach((dot, i) => {
    dot.classList.toggle("dot--active", i === currentIndex);
  });
}

// Общий UI‑апдейт
function updateUI() {
  goToSlide(currentIndex);
}

// Автопрокрутка
function startAutoSlide() {
  stopAutoSlide();
  autoSlideTimer = setInterval(() => {
    goToSlide(currentIndex + 1);
  }, AUTO_SLIDE_MS);
}

function stopAutoSlide() {
  if (autoSlideTimer !== null) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

function restartAutoSlide() {
  startAutoSlide();
}

// Фильтрация по категории
function applyFilter(tag) {
  const query = searchInput.value.trim().toLowerCase();

  filteredNews = allNews.filter((item) => {
    const matchTag = tag === "all" ? true : item.tag === tag;
    const matchSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchTag && matchSearch;
  });

  renderSlides();
}

// Чип активен
function setActiveChipByTag(tag) {
  chips.forEach((chip) => {
    const filter = chip.dataset.filter;
    chip.classList.toggle("chip--active", filter === tag || (tag === "all" && filter === "all"));
  });
}

// Обновление статус-бара
function updateStatusBar() {
  const count = filteredNews.length;
  statusCount.textContent =
    count === 0
      ? "Нет материалов"
      : count === 1
      ? "1 материал"
      : `${count} материалов`;

  const activeChip = document.querySelector(".chip--active");
  const label =
    activeChip && activeChip.dataset.filter !== "all"
      ? activeChip.textContent.trim()
      : "все категории";
  statusFilter.textContent = `Фильтр: ${label.toLowerCase()}`;
}

// Слушатели кнопок
prevBtn.addEventListener("click", () => {
  goToSlide(currentIndex - 1);
  restartAutoSlide();
});

nextBtn.addEventListener("click", () => {
  goToSlide(currentIndex + 1);
  restartAutoSlide();
});

// Наведение мыши — пауза
track.addEventListener("mouseenter", stopAutoSlide);
track.addEventListener("mouseleave", startAutoSlide);

// Клики по чипам
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("chip--active"));
    chip.classList.add("chip--active");
    const tag = chip.dataset.filter;
    applyFilter(tag);
  });
});

// Поиск
searchInput.addEventListener("input", () => {
  const activeChip = document.querySelector(".chip--active");
  const tag = activeChip ? activeChip.dataset.filter : "all";
  applyFilter(tag);
});

// Инициализация
renderSlides();
startAutoSlide();

/*
 * Дальше можно:
 * 1) Подключить реальный News API и подменять allNews на данные из сети.[web:61][web:68]
 * 2) Добавить сохранение выбранного фильтра и позиции в localStorage.[web:65]
 * 3) Вынести карусель в отдельный модуль и переиспользовать её в других проектах.
 */
