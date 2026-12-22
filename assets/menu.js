import { validateMenu, safeImage, findCocktails } from './model.js?v=5';
import { STRINGS, SUPPORTED_LANGUAGES, localizeMenu } from './localization.js?v=5';

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function drinkCard(drink, index, language = 'en') {
  const ui = STRINGS[language] || STRINGS.en;
  const card = el('article', 'drink');
  card.dataset.id = drink.id;
  const picture = el('div', 'drink-picture');
  const src = safeImage(drink.image);
  if (src) {
    const img = el('img');
    img.src = src;
    img.alt = drink.imageAlt || drink.name;
    if (['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(drink.imageCrop)) {
      img.className = 'photo-sheet ' + drink.imageCrop;
      picture.classList.add('sheet-frame');
    }
    img.loading = index < 2 ? 'eager' : 'lazy';
    img.addEventListener('error', () => {
      img.remove();
      picture.append(el('span', 'image-fallback', drink.name));
    }, { once: true });
    picture.append(img);
  } else picture.append(el('span', 'image-fallback', drink.name));

  const body = el('div', 'drink-body');
  const heading = el('div', 'drink-heading');
  heading.append(el('h2', '', drink.name), el('span', 'drink-number', String(index + 1).padStart(2, '0')));
  body.append(heading, el('p', 'tasting-notes', drink.tastingNotes), el('p', 'drink-description', drink.description));
  const details = el('details', 'recipe');
  const summary = el('summary', '', ui.recipe);
  summary.setAttribute('aria-label', ui.recipeLabel(drink.name));
  details.append(summary);
  const list = el('ul');
  drink.ingredients.forEach(item => list.append(el('li', '', item)));
  details.append(list, el('p', 'method', drink.recipe));
  if (drink.tags?.length) details.append(el('p', 'credit', ui.tags + ': ' + drink.tags.join(' · ')));
  if (drink.source?.name) details.append(el('p', 'credit', ui.source(drink.source.name)));
  if (drink.imageCredit) details.append(el('p', 'credit', drink.imageCredit));
  body.append(details);
  card.append(picture, body);
  return card;
}

if (document.querySelector('#drinks')) {
  const $ = selector => document.querySelector(selector);
  const container = document.querySelector('#drinks');
  const search = document.querySelector('#cocktail-search');
  const clear = document.querySelector('#clear-search');
  const count = document.querySelector('#result-count');
  const controls = [...document.querySelectorAll('[data-view]')];
  const languageControls = [...document.querySelectorAll('[data-language]')];
  const viewKey = 'house-menu-view-v1';
  const languageKey = 'house-menu-language-v1';
  let view = 'photos';
  let language = navigator.language?.toLowerCase().startsWith('hu') ? 'hu' : 'en';
  let data, cards = [], empty, loadingError = false;
  try { if (localStorage.getItem(viewKey) === 'compact') view = 'compact'; } catch {}
  try { const saved = localStorage.getItem(languageKey); if (SUPPORTED_LANGUAGES.includes(saved)) language = saved; } catch {}
  if (!search) view = 'photos';

  function applyLabels() {
    const ui = STRINGS[language];
    document.documentElement.lang = language;
    const title = data ? localizeMenu(data, language).settings.title : ui.defaultTitle;
    document.title = title;
    if ($('#event-title')) $('#event-title').textContent = title;
    $('main')?.setAttribute('aria-label', ui.menu);
    $('.menu-controls')?.setAttribute('aria-label', ui.browse);
    container.setAttribute('aria-label', ui.cocktails);
    search?.setAttribute('aria-label', ui.search);
    search?.setAttribute('placeholder', ui.placeholder);
    if (clear) clear.textContent = ui.clear;
    $('.view-control')?.setAttribute('aria-label', ui.view);
    $('.language-control')?.setAttribute('aria-label', ui.language);
    if ($('[data-view="photos"]')) $('[data-view="photos"]').textContent = ui.photos;
    if ($('[data-view="compact"]')) $('[data-view="compact"]').textContent = ui.compact;
    if ($('#other-drinks-heading')) $('#other-drinks-heading').textContent = ui.otherTitle;
    if ($('#other-drinks-intro')) $('#other-drinks-intro').textContent = ui.otherIntro;
    $('meta[name="description"]')?.setAttribute('content', ui.description);
    languageControls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    if (!data && count) count.textContent = loadingError ? ui.unavailable : ui.loading;
    if (!data) container.replaceChildren(el('p', loadingError ? 'notice' : '', loadingError ? ui.error : ui.loading));
  }

  function setView(next) {
    view = next;
    document.body.classList.toggle('compact-view', view === 'compact');
    for (const card of cards) {
      const picture = card.querySelector('.drink-picture');
      if (view === 'compact') card.querySelector('details').append(picture);
      else card.prepend(picture);
    }
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    try { localStorage.setItem(viewKey, view); } catch {}
  }

  function filter() {
    if (!data) return;
    const ui = STRINGS[language];
    const query = search?.value.trim() || '';
    const matches = findCocktails(data.cocktails, query);
    const ids = new Set(matches.map(drink => drink.id));
    cards.forEach(card => { card.hidden = !ids.has(card.dataset.id); });
    empty.hidden = matches.length > 0;
    empty.textContent = query ? ui.noMatches : ui.empty;
    if (count) count.textContent = ui.count(matches.length, cards.length, !!query);
    if (clear) clear.hidden = !search?.value;
  }

  function renderMenu() {
    const open = new Set(cards.filter(card => card.querySelector('details').open).map(card => card.dataset.id));
    const localized = localizeMenu(data, language);
    const available = findCocktails(data.cocktails);
    const localizedById = new Map(localized.cocktails.map(drink => [drink.id, drink]));
    cards = available.map((drink, index) => {
      const card = drinkCard(localizedById.get(drink.id), index, language);
      card.querySelector('details').open = open.has(drink.id);
      return card;
    });
    container.replaceChildren(...cards);
    empty = el('p', 'empty-state');
    empty.hidden = true;
    container.append(empty);
    setView(view);
    filter();
    const other = $('#other-drinks');
    const otherList = $('#other-drinks-list');
    const extras = localized.additionalDrinks || [];
    if (other && otherList) {
      otherList.replaceChildren(...extras.map(name => el('li', '', name)));
      other.hidden = extras.length === 0;
    }
  }

  languageControls.forEach(button => button.addEventListener('click', () => {
    const next = button.dataset.language;
    if (!SUPPORTED_LANGUAGES.includes(next)) return;
    language = next;
    try { localStorage.setItem(languageKey, language); } catch {}
    applyLabels();
    if (data) renderMenu();
  }));
  search?.addEventListener('input', filter);
  search?.addEventListener('search', filter);
  search?.addEventListener('keydown', event => {
    if (event.key === 'Escape') { search.value = ''; filter(); }
  });
  clear?.addEventListener('click', () => { search.value = ''; filter(); search.focus(); });
  controls.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  applyLabels();

  try {
    const response = await fetch(new URL('../data/menu.json', import.meta.url), { cache: 'no-store' });
    if (!response.ok) throw new Error('Menu unavailable');
    data = validateMenu(await response.json());
    applyLabels();
    renderMenu();
    if (search) search.disabled = false;
    controls.forEach(button => { button.disabled = false; });
  } catch {
    data = null;
    loadingError = true;
    applyLabels();
  }
}
