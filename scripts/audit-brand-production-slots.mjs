import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright'));
const url = process.env.PSI_PREVIEW_URL;
if (!url) throw new Error('Set PSI_PREVIEW_URL');
const output = 'artifacts/brand-production-slots';
fs.mkdirSync(output, { recursive: true });
const rows = [];
const contract = JSON.parse(fs.readFileSync('content/branding/production-slots-v1.json', 'utf8'));
const approval = JSON.parse(fs.readFileSync(contract.approvedBrandFiles, 'utf8'));
if (approval.decision !== 'DESIGN_AND_FILES_APPROVED_APPLY_AFTER_VERIFICATION') throw new Error('Brand file approval is missing');
const replacement = JSON.parse(fs.readFileSync(contract.titleMarkReplacement, 'utf8'));
const homeArt = JSON.parse(fs.readFileSync(replacement.assetManifest, 'utf8'));
const runtimeMark = contract.runtimeTitleMark;
if (replacement.authority !== 'USER_REQUEST_NEW_PSI_MAIN_AND_HELMET_BRANDING_20261017' ||
    runtimeMark.uri !== replacement.runtimeMark || runtimeMark.uri !== homeArt.mark.uri) throw new Error('Title replacement provenance mismatch');
const runtimeBrandFiles = [runtimeMark, ...approval.approvedRuntimeFiles.filter(file => file.id.startsWith('symbol'))];
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
try {
  const views = [[1440, 900], [390, 844], [844, 390], [1024, 768]].flatMap(([width, height]) => ['light', 'dark'].map(colorScheme => ({ width, height, colorScheme })));
  for (const { width, height, colorScheme } of views) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto(url);
    if(await page.locator('.rg-home').count()){
      await page.locator('.rg-hero-art').evaluate(async image=>image.decode());
      const rg=await page.evaluate(()=>{
        const home=document.querySelector('.rg-home');
        const wordmark=document.querySelector('.rg-brand img');
        const art=document.querySelector('.rg-hero-art');
        const actions=[...home.querySelectorAll('.rg-card')];
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
        return {layout:home?.dataset.titleLayout,wordmark:{uri:new URL(wordmark.currentSrc).pathname,loaded:wordmark.complete&&wordmark.naturalWidth>0,box:rect(wordmark)},
          hero:{uri:new URL(art.currentSrc).pathname,loaded:art.complete&&art.naturalWidth>0,box:rect(art)},
          actions:actions.map(e=>({mode:['guard','watch','story'].find(mode=>e.classList.contains('is-'+mode)),visible:e.getBoundingClientRect().height>150,disabled:e.disabled})),
          overflow:document.documentElement.scrollWidth>innerWidth};
      });
      const expectedMark=runtimeBrandFiles.find(item=>item.uri===rg.wordmark.uri);
      const response=await page.request.get(new URL(rg.wordmark.uri,url).href);
      const markSha=createHash('sha256').update(await response.body()).digest('hex');
      const verified=Boolean(expectedMark&&response.ok()&&markSha===expectedMark.sha256);
      const pass=verified&&rg.layout==='REIGNITION_V1'&&rg.wordmark.loaded&&rg.hero.loaded&&
         rg.actions.map(item=>item.mode).join(',')==='guard,watch,story'&&rg.actions.every(item=>item.visible&&!item.disabled)&&!rg.overflow&&!errors.length;
      const images=[{id:'REIGNITION_HERO',uri:rg.hero.uri,sha256:'runtime-screen',loaded:rg.hero.loaded,matchesContract:rg.hero.loaded}];
      rows.push({width,height,colorScheme,images,wordmark:rg.wordmark,brandFiles:[{uri:rg.wordmark.uri,sha256:markSha,matchesApproval:verified}],overflow:rg.overflow,errors,pass,scope:'REIGNITION_NEW_TITLE_APPROVED_MARK_REAL_DOM'});
      await page.screenshot({path:`${output}/${width}x${height}-${colorScheme}-title.png`,fullPage:true});
      await page.close();continue;
    }
    await page.locator('.commercial-title-home').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const images = [];
    for (const { id, selector, uri, width: expectedWidth, height: expectedHeight, fit, variants = [] } of contract.slots) {
      const locator = page.locator(selector);
      await locator.waitFor({ state: 'attached' });
      await locator.evaluate(async image => { if (!image.complete) await image.decode(); });
      const metadata = await locator.evaluate(image => {
        const rect = image.getBoundingClientRect(), style = getComputedStyle(image);
        return {
          uri: new URL(image.currentSrc).pathname,
          naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          objectFit: style.objectFit, objectPosition: style.objectPosition,
          transform: style.transform, opacity: style.opacity,
          loaded: image.complete && image.naturalWidth > 0,
        };
      });
      const file = path.resolve('public', metadata.uri.replace(/^\//, ''));
      const publicRoot = path.resolve('public') + path.sep;
      if (!file.startsWith(publicRoot)) throw new Error(`Asset escapes public directory: ${id}`);
      if (!fs.existsSync(file)) throw new Error(`No local delivery file for ${id}: ${metadata.uri}`);
      const deliveries = [{ uri, width: expectedWidth, height: expectedHeight }, ...variants];
      const expected = deliveries.find(delivery => delivery.uri === metadata.uri);
      const matchesContract = Boolean(expected && metadata.naturalWidth === expected.width &&
        metadata.naturalHeight === expected.height && metadata.objectFit === fit);
      images.push({ id, ...metadata, matchesContract, visible: await locator.isVisible(),
        bytes: fs.statSync(file).size, sha256: createHash('sha256').update(fs.readFileSync(file)).digest('hex') });
    }
    await page.locator('.commercial-title-wordmark img').evaluate(image => image.decode());
    const wordmark = await page.locator('.commercial-title-logo').evaluate(element => {
      const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
      const image = element.querySelector('img');
      return { type: 'DIRECTOR_APPROVED_FILE_REQUIRES_RUNTIME_VERIFICATION', uri: new URL(image.currentSrc).pathname,
        naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
        accessibleName: element.getAttribute('aria-label'), fontFamily: style.fontFamily,
        box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
    });
    const icon = await page.locator('link[rel="icon"]').evaluateAll(elements => elements.map(element => ({ uri: new URL(element.href).pathname, media: element.media, matches: matchMedia(element.media).matches })));
    const brandFiles = [];
    for (const uri of [wordmark.uri, ...icon.map(item => item.uri)]) {
      const expected = runtimeBrandFiles.find(file => file.uri === uri);
      if (!expected) throw new Error(`Unapproved brand delivery: ${uri}`);
      const response = await page.request.get(new URL(uri, url).href);
      const bytes = await response.body();
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      brandFiles.push({ uri, sha256, matchesApproval: response.ok() && sha256 === expected.sha256 });
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await page.screenshot({ path: `${output}/${width}x${height}-${colorScheme}-title.png`, fullPage: true });
    const expectedWordmark = runtimeBrandFiles.find(file => file.uri === wordmark.uri);
    const pass = images.every(image => image.loaded && image.matchesContract) && brandFiles.every(file => file.matchesApproval) &&
      wordmark.accessibleName === 'NEW PSI : ZERO DAY' && wordmark.naturalWidth === expectedWordmark.width && wordmark.naturalHeight === expectedWordmark.height &&
      icon.length === 2 && icon.filter(item => item.matches).length === 1 && !overflow && !errors.length;
    rows.push({ width, height, colorScheme, images, wordmark, icon, brandFiles, overflow, errors, pass });
    await page.close();
  }
  const identities = new Map();
  for (const row of rows) for (const image of row.images) {
    const key = `${image.id}:${image.uri}`;
    if (identities.has(key) && identities.get(key) !== image.sha256) throw new Error(`Viewport asset identity drift: ${key}`);
    identities.set(key, image.sha256);
  }
  fs.writeFileSync(`${output}/report.json`, JSON.stringify({
    url, scope: 'ACTUAL_DOM_SLOT_AND_LOCAL_BINARY_AUDIT_NOT_ART_OR_RIGHTS_APPROVAL', rows,
  }, null, 2));
  console.log(JSON.stringify(rows.map(({ width, height, pass, images, wordmark, icon }) => ({
    width, height, pass, wordmark, icon,
    images: images.map(({ id, uri, naturalWidth, naturalHeight, box, visible, objectFit, objectPosition }) =>
      ({ id, uri, naturalWidth, naturalHeight, box, visible, objectFit, objectPosition })),
  }))));
  if (rows.some(row => !row.pass)) process.exitCode = 1;
} finally { await browser.close(); }
