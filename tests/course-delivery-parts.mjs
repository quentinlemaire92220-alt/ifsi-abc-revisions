// Compare les ajouts aux cours déjà publiés : tous les courseId connus,
// même si le registre contenait déjà la partie 1 avant ce commit.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {validatePartChanges} from './course-delivery-parts-lib.mjs';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const git = args => execFileSync('git', args, {encoding:'utf8', stdio:['ignore','pipe','pipe']}).trim();
function showJson(ref, path, fallback = null) {
  try { return JSON.parse(git(['show', ref + ':' + path])); }
  catch (error) {
    if (fallback !== null) return fallback;
    throw error;
  }
}
function findBase() {
  const requested = String(process.env.IFSI_BASE_SHA || '').trim();
  const options = /^[0-9a-f]{7,40}$/i.test(requested) && !/^0+$/.test(requested)
    ? [requested, 'HEAD^'] : ['HEAD^'];
  for (const ref of options) {
    try { showJson(ref, 'course-registry-v741.json'); return ref; }
    catch { /* history uninitialized */ }
  }
  throw new Error('Historique Git introuvable pour la comparaison différentielle');
}
const base = findBase();
const oldManifest = showJson(base, 'docs/course-deliveries.json', {courses:[]});
const currentManifest = read('docs/course-deliveries.json');
const changed = git(['diff','--name-only',base,'HEAD'])
  .split(/\r?\n/).filter(path => /^qextra-[\w-]+\.txt$/.test(path));
const manifestBanks = [oldManifest,currentManifest].flatMap(manifest =>
  (manifest.courses||[]).flatMap(c => c.qcmBanks || (c.qcmBank ? [c.qcmBank] : [])));
const catalogueBanks=git(["ls-tree","--name-only",base]).split(/\r?\n/).filter(p=>/^qextra-[\w-]+\.txt$/.test(p)&&git(["show",base+":"+p]).startsWith("["));
const qextra = [...new Set([...catalogueBanks,...changed,...manifestBanks])]
  .filter(path => typeof path === 'string' && /^[\w/-]+\.(txt|json)$/.test(path) &&
    !path.includes('..'));
function load(ref) {
  const current = ref === 'HEAD';
  const json = path => current ? read(path) : showJson(ref, path);
  const bank = qextra.flatMap(path => {
    const rows=current?(fs.existsSync(path)?read(path):[]):showJson(base,path,[]);
    // Old packs predate stable course metadata; only unchanged historical rows may be skipped.
    if (!catalogueBanks.includes(path)) return rows;
    const unlinked = q => !q.id || !q.courseId;
    if (current && changed.includes(path)) {
      // A mixed historical bank may contain unrelated rows predating course IDs.
      // Compare the entire sequence, including multiplicity. Reject any edit,
      // deletion or addition among those rows before comparing linked items.
      const legacy = showJson(base,path).filter(unlinked);
      if (JSON.stringify(legacy) !== JSON.stringify(rows.filter(unlinked)))
        throw new Error(path+': question sans ID ou courseId ajoutée, modifiée ou supprimée');
    }
    return rows.filter(q=>!unlinked(q));
  });
  for (const item of bank) if (!item.id || !item.courseId)
    throw new Error('Question ajoutée sans ID ni courseId dans une banque QCM');
  return {
    registry:json('course-registry-v741.json'),
    sheets:[1,2,3].flatMap(i=>json('sheets-'+i+'.json')),
    infographics:json('infographics.json'),
    vocals:json('vocals.json'),
    questions:[...new Map(bank.map(q=>[q.courseId+"\0"+q.id,q])).values()]
  };
}
const previous = load(base);
const current = load('HEAD');
const supplements = fs.existsSync('docs/qcm-supplements.json') ? read('docs/qcm-supplements.json') : {supplements:[]};
const result = validatePartChanges(previous,current,oldManifest,currentManifest,supplements);
console.log('✅ Parties de cours déjà publiés : ' + result.courses + ' cours, ' +
  result.resources + ' nouvelles ressources contrôlées (base '+base+')');
