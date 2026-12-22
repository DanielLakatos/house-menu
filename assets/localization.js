export const SUPPORTED_LANGUAGES = ['en', 'hu'];
export const TRANSLATABLE_FIELDS = ['name', 'description', 'tastingNotes', 'ingredients', 'recipe', 'imageAlt', 'imageCredit', 'tags'];

export const STRINGS = {
  en: {
    defaultTitle: "Christmas at Judit and Daniel's",
    menu: 'Drinks menu', browse: 'Browse cocktails', cocktails: 'Cocktails', search: 'Search cocktails',
    placeholder: 'Name, ingredient or taste', clear: 'Clear', view: 'Cocktail view', photos: 'Photos', compact: 'Compact', language: 'Language',
    loading: 'Loading cocktails…', recipe: 'Ingredients & recipe', recipeLabel: name => `Ingredients & recipe for ${name}`,
    tags: 'Tags', source: name => `Recipe adapted from ${name}.`,
    noMatches: 'No cocktails match that search. Try a name, ingredient or taste.',
    empty: 'No cocktails on the menu right now. Ask your host what’s available.',
    unavailable: 'Menu unavailable', error: 'The menu couldn’t load. Please refresh to try again.',
    otherTitle: 'Something else?', otherIntro: "If cocktails aren't your thing, there's also:",
    description: "Browse the Christmas drinks menu at Judit and Daniel's.",
    count: (found, total, filtered) => filtered ? `${found} of ${total} cocktails` : `${total} ${total === 1 ? 'cocktail' : 'cocktails'}`
  },
  hu: {
    defaultTitle: 'Karácsony Juditnál és Danielnél',
    menu: 'Itallap', browse: 'Koktélok böngészése', cocktails: 'Koktélok', search: 'Koktélok keresése',
    placeholder: 'Név, alapanyag vagy íz', clear: 'Törlés', view: 'Koktélok nézete', photos: 'Képekkel', compact: 'Tömör', language: 'Nyelv',
    loading: 'Koktélok betöltése…', recipe: 'Hozzávalók és elkészítés', recipeLabel: name => `Hozzávalók és elkészítés: ${name}`,
    tags: 'Címkék', source: name => `A recept alapja: ${name}.`,
    noMatches: 'Nincs találat. Próbálj egy nevet, alapanyagot vagy ízt.',
    empty: 'Most nincs koktél az itallapon. Kérdezd meg a házigazdát, mi kapható.',
    unavailable: 'Az itallap nem érhető el', error: 'Nem sikerült betölteni az itallapot. Frissítsd az oldalt, és próbáld újra.',
    otherTitle: 'Valami mást?', otherIntro: 'Ha nem koktélt innál, ezekből is választhatsz:',
    description: 'Karácsonyi itallap Juditnál és Danielnél.',
    count: (found, total, filtered) => filtered ? `${found} / ${total} koktél` : `${total} koktél`
  }
};

export function setEnglishField(record, field, value) {
  if (TRANSLATABLE_FIELDS.includes(field) && JSON.stringify(record[field]) !== JSON.stringify(value)) delete record.translations?.hu?.[field];
  record[field] = value;
}

export function localizeMenu(menu, language) {
  if (language === 'en') return menu;
  const translation = menu.translations?.[language] || {};
  return {
    ...menu,
    settings: { ...menu.settings, ...translation.settings },
    additionalDrinks: translation.additionalDrinks ?? menu.additionalDrinks,
    cocktails: menu.cocktails.map(drink => {
      const localized = { ...drink };
      const fields = drink.translations?.[language] || {};
      for (const key of TRANSLATABLE_FIELDS) if (fields[key] !== undefined) localized[key] = fields[key];
      return localized;
    })
  };
}
