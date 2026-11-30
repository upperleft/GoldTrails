import fs from 'node:fs';
import {creatorVideoLink} from '../creator-channel-links.js';
import {geoEquirectangular,geoPath} from 'd3-geo';
import {escapeHtml as h} from '../directory-views.js';
import {creatorPlacements} from '../../dist/creator-map-shared.js';
const countries=JSON.parse(fs.readFileSync(new URL('../../database/map-data/world-countries-110m.geojson',import.meta.url)));
const project=geoEquirectangular().scale(180/Math.PI).translate([180,90]);
const path=geoPath(project);
const land=countries.features.map(f=>`<path d="${path(f)}"><title>${h(f.properties.name)}</title></path>`).join('');
export function worldCreatorPoints(records){
 const placements=creatorPlacements(records,p=>p.mapRegion||p.regions[0]);
 return records.filter(p=>placements.has(p.slug)).map(p=>{const r=p.mapRegion||p.regions[0],label=r.label.toLowerCase();return {...p,worldPoint:project(placements.get(p.slug).slice().reverse()),worldArea:/australia|nsw/.test(label)?'australia':/ariège|wales|scotland|united kingdom/.test(label)?'europe':'world'};});
}
export function worldExplorer(records){
 const points=worldCreatorPoints(records);
 return `<div class="almanac-view-tabs" role="tablist" aria-label="Almanac map view">${[['north-america','U.S. & Canada'],['australia','Australia'],['europe','Europe'],['world','World']].map(([id,label],i)=>`<button type="button" role="tab" id="map-tab-${id}" aria-controls="${i?'almanac-world-panel':'almanac-north-america-panel'}" aria-selected="${!i}" tabindex="${i?-1:0}" data-map-view="${id}">${label}</button>`).join('')}</div><section id="almanac-world-panel" role="tabpanel" aria-labelledby="map-tab-world" hidden><p id="world-map-description">Explore the public regions associated with prospecting creators. Country research guides are not yet available outside the U.S. and Canada. Markers are approximate regional anchors, not homes, claims, or permitted digging sites.</p><svg class="almanac-world-map" viewBox="0 0 360 180" role="group" aria-label="Worldwide prospecting creators"><g class="world-countries" aria-hidden="true">${land}</g>${points.map(p=>`<a href="/prospectors/${h(p.slug)}/" data-world-creator="${h(p.slug)}" data-world-area="${p.worldArea}" aria-label="${h(p.name+' — '+p.location)}"><title>${h(p.name+' — '+p.location)}</title><circle cx="${p.worldPoint[0]}" cy="${p.worldPoint[1]}" r="1.4"/></a>`).join('')}</svg><p id="world-map-status" role="status" aria-live="polite"></p><ul class="world-creator-list">${points.map(p=>`<li data-world-creator="${h(p.slug)}" data-world-area="${p.worldArea}"><a href="/prospectors/${h(p.slug)}/">${h(p.name)}</a> · ${h(p.location)} ${creatorVideoLink(p)}</li>`).join('')}</ul><p class="almanac-fineprint">Made with <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Natural Earth</a> public-domain country boundaries. These small-scale boundaries are for orientation.</p></section>`;
}
