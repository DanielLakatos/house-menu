import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {localizeMenu, STRINGS, TRANSLATABLE_FIELDS, setEnglishField} from '../assets/localization.js';
import {validateMenu,findCocktails} from '../assets/model.js';
const menu=JSON.parse(await readFile(new URL('../data/menu.json',import.meta.url),'utf8'));
const quantities=value=>(value.match(/\d+(?:[.,]\d+)?/g)||[]).map(number=>Number(number.replace(',','.')));

test('every existing cocktail has complete Hungarian text and identical ingredient quantities',()=>{
 for(const drink of menu.cocktails){
  const hu=drink.translations?.hu;
  assert.ok(hu,`Missing Hungarian: ${drink.id}`);
  for(const key of TRANSLATABLE_FIELDS)assert.ok(hu[key]!==undefined,`${drink.id}: ${key}`);
  assert.equal(hu.ingredients.length,drink.ingredients.length,drink.id);
  drink.ingredients.forEach((ingredient,index)=>assert.deepEqual(quantities(hu.ingredients[index]),quantities(ingredient),`${drink.id}: ingredient ${index}`));
  assert.equal(hu.tags.length,drink.tags.length,drink.id);
 }
});
test('localizing preserves availability, order, images and the English source',()=>{
 const original=structuredClone(menu),hu=localizeMenu(menu,'hu');
 assert.deepEqual(menu,original);
 assert.equal(localizeMenu(menu,'en'),menu);
 assert.match(hu.settings.title,/Karácsony/);
 assert.deepEqual(hu.additionalDrinks,['Kávé','Tea','Sör','Alkoholmentes sör','Borok','Gyümölcslevek']);
 assert.deepEqual(hu.cocktails.map(d=>[d.id,d.available,d.image]),menu.cocktails.map(d=>[d.id,d.available,d.image]));
 assert.equal(hu.cocktails.find(d=>d.id==='whiskey-coke').name,'Whisky-kóla');
});
test('search accepts Hungarian ingredients, tastes and English names in either language',()=>{
 const ids=query=>findCocktails(menu.cocktails,query).map(d=>d.id);
 assert.deepEqual(ids('gyömbér'),['kentucky-buck']);
 assert.deepEqual(ids('GYOMBER'),ids('gyömbér'));
 assert.ok(ids('friss').includes('mint-julep'));
 assert.ok(ids('menta').includes('southside'));
 assert.deepEqual(ids('whisky kola'),['whiskey-coke']);
 assert.deepEqual(ids('Negroni'),['negroni']);
 assert.deepEqual(ids('tequila'),[]);
});
test('both language dictionaries cover the same UI states',()=>{
 assert.deepEqual(Object.keys(STRINGS.en).sort(),Object.keys(STRINGS.hu).sort());
 assert.equal(STRINGS.hu.count(3,20,true),'3 / 20 koktél');
 assert.equal(STRINGS.en.count(1,1,false),'1 cocktail');
});
test('English edits discard only the stale translated field and fall back to the updated value',()=>{
 const next=structuredClone(menu),drink=next.cocktails[0],oldRecipe=drink.translations.hu.recipe;
 setEnglishField(drink,'description',drink.description);
 assert.ok(drink.translations.hu.description);
 setEnglishField(drink,'ingredients',['45 ml gin']);
 assert.equal(drink.translations.hu.ingredients,undefined);
 assert.equal(drink.translations.hu.recipe,oldRecipe);
 assert.deepEqual(localizeMenu(next,'hu').cocktails[0].ingredients,['45 ml gin']);
 setEnglishField(drink,'available',false);
 assert.equal(drink.translations.hu.recipe,oldRecipe);
});
test('old backups remain valid and malformed translation values are rejected',()=>{
 const old=structuredClone(menu);delete old.translations;old.cocktails.forEach(d=>delete d.translations);assert.doesNotThrow(()=>validateMenu(old));
 const broken=structuredClone(menu);broken.cocktails[0].translations.hu.ingredients=[42];assert.throws(()=>validateMenu(broken),/translated/);
 const brokenList=structuredClone(menu);brokenList.translations.hu.additionalDrinks=[false];assert.throws(()=>validateMenu(brokenList),/translated/);
});
