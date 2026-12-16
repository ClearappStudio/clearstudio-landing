import {rooms,showPath} from './catalogue.mjs'
const links=[
 "https://clearstudioapp.gumroad.com/l/arrival-digitalEdition",
 "https://clearstudioapp.gumroad.com/l/OpenSky-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/Signals-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/BetweenShapes-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/Bloom-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/BlueHour-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/StillWater-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/North-DigitalEdition",
 "https://clearstudioapp.gumroad.com/l/RoomsOfLight-DigitalEdition"
]
export const pages=['edition','works','licence']
export const editionPath=showPath+'/digital-edition'
const buy=(k,copy)=>`<a href="${links[k]}" target="_blank" rel="noopener noreferrer">${copy}</a>`
export function edition(page){
 if(page==='works')return `<div class="deWorks"><small>Individual digital editions　 /　 €10 each</small><h2>Choose a <em>room.</em></h2><p>Each work includes three images for Mac, iPad and iPhone. Select a work to open Gumroad.</p><div>${rooms.map((r,k)=>buy(k,`<img src="work/${r.id}.webp" alt=""><span>${r.name} ↗︎</span>`)).join('')}</div></div>`
 if(page==='licence')return `<div class="deTerms"><small>Personal digital licence</small><h2>One person.<br><em>All your screens.</em></h2><dl>
 <dt>Use</dt><dd>Your personal screens, including a work device you use.</dd>
 <dt>Adapt</dt><dd>Crop, scale and reposition the images to fit your screens.</dd>
 <dt>Share</dt><dd>Photos and screenshots of your setup are welcome.</dd>
 <dt>Excluded</dt><dd>Redistribution, resale, commercial use, derivative works and AI training.</dd></dl></div>`
 return `<div class="deIntro"><div class="deScreens" aria-label="Arrival on Mac, iPad and iPhone">
 ${['','-ipad','-iphone'].map((suffix,k)=>`<img src="work/arrival${suffix}.webp" alt="Arrival for ${['Mac','iPad','iPhone'][k]}">`).join('')}</div>
 <div><small>Rooms of Light　 /　 Exhibition 01</small><h2>Digital <em>Edition</em></h2><p>Take the light with you. Each work has been composed separately for Mac, iPad and iPhone.</p>
 ${buy(8,'<span>Complete edition<small>8 works · 24 images · Gumroad</small></span>€50　↗︎')}
 <button data-gl="works"><span>Choose a work<small>1 work · 3 images</small></span>€10　→</button>
 <button data-gl="licence">Personal digital licence</button></div></div>`
}
