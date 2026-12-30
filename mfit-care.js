/* MFit: two calm guides.
   iso():  what to watch with isotretinoin (acne capsules). Source: patient leaflet (BASG). No amounts, no suggestions, the doctor decides.
           Which medicine it is is never stored; the button only sets "care" in mfit_supps_v256, which switches the supplement suggestions off.
   look(): a leaner face and body. Eating less is only named for adults who may do a cut (mfitLean.state); never under 18, when slim or with "care".
   No storage of its own. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,toast}=U,L=()=>window.mfitLean,care=()=>!!window.mfitSupps?.get().care;
const rows=l=>'<ul class="ln-r">'+l.map(x=>'<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>').join('')+'</ul>',list=l=>'<ul class="ln-x">'+l.map(x=>'<li>'+x+'</li>').join('')+'</ul>',warn=(t,p)=>'<div class="su-w"><b>'+t+'</b><p>'+p+'</p></div>';
function iso(){
 const b=sheet('Isotretinoin','<div class="ln ca-iso"></div>',{tall:true}),el=b.querySelector('.ca-iso');
 const show=()=>{el.innerHTML='<p>Isotretinoin steckt in Kapseln gegen starke Akne, zum Beispiel in Ciscutan. Hier siehst du, worauf du achten solltest. Was für dich passt, entscheidet dein Arzt.</p>'
  +(care()?'':'<button type="button" class="m2-block" data-care>Ich nehme Isotretinoin</button><p class="m2-fine">MFit schlägt dir dann keine Supplements mehr vor. Welches Medikament du nimmst, wird nicht gespeichert.</p>')
  +'<h3>Nicht nehmen</h3>'+rows([['Vitamin A und Lebertran','Isotretinoin ist mit Vitamin A verwandt. Zusammen steigt das Risiko für Nebenwirkungen. Lies auch bei Multivitamin und Proteinpulver die Zutaten: Retinol, Retinylacetat und Retinylpalmitat sind Vitamin A.'],['Antibiotika aus der Gruppe der Tetrazykline','Zum Beispiel Doxycyclin oder Minocyclin, sie werden auch gegen Akne verschrieben. Zusammen kann der Druck im Kopf gefährlich steigen. Nimm keine alten Packungen. Hast du beides bekommen, ruf gleich deinen Arzt an.'],['Booster, Fatburner und Kräuter-Mischungen','Oft ist unklar, was drin ist. Manche können die Leber zusätzlich belasten.']])
  +'<h3>Zuerst Arzt oder Apotheke fragen</h3>'+rows([['Kreatin und Proteinpulver','Sag deinem Arzt, dass du es nimmst. Kreatin kann einen Nierenwert im Blut verändern.'],['Einzelne Vitamine und Mineralstoffe','Zum Beispiel Vitamin D, Magnesium oder Zink. Nur ohne Vitamin A und nicht hoch dosiert.'],['Flohsamenschalen','Sie können die Aufnahme von Medikamenten bremsen. Frag nach dem richtigen Abstand und trink viel Wasser dazu.']])
  +'<h3>Essen und Training</h3>'+list(['Nimm die Kapseln zum Essen, genau wie verordnet.','Obst und Gemüse sind kein Problem. Lass aber Leber weg, sie enthält sehr viel Vitamin A.','Trainiere weniger hart. Muskeln und Gelenke können schmerzen.','Schütz deine Haut vor der Sonne.','Trink am besten keinen Alkohol.'])
  +warn('Sofort zum Arzt','Bei diesen Zeichen nicht abwarten:')
  +list(['Starke Muskelschmerzen, Schwäche oder dunkler Urin','Gelbe Haut oder gelbe Augen','Starke Bauchschmerzen','Starke Kopfschmerzen mit Übelkeit oder Sehstörungen','Atemnot, Schwellungen oder ein schwerer Hautausschlag','Du bist ungewohnt traurig, ängstlich oder gereizt','Du bist schwanger oder könntest es sein. Isotretinoin schadet dem ungeborenen Kind schwer.'])
  +'<h3>Das kannst du deinen Arzt fragen</h3>'+list(['Darf ich Proteinpulver und Kreatin nehmen?','Wie hart darf ich trainieren?','Passen meine Leberwerte, Blutfette und Muskelwerte?','Darf ich gerade abnehmen?'])
  +'<p class="m2-fine">Setz das Medikament nicht selbst ab. Allgemeine Infos, keine medizinische Beratung. Es gilt, was dein Arzt sagt und was im Beipackzettel steht. Quelle: Gebrauchsinformation Ciscutan, Bundesamt für Sicherheit im Gesundheitswesen (BASG).</p>';};
 show();el.addEventListener('click',e=>{if(!e.target.closest('[data-care]'))return;window.mfitSupps.save({...window.mfitSupps.get(),care:true});show();toast('Vorschläge sind ausgeschaltet');});
}
const SAME=[['Gut schlafen','Zu wenig Schlaf lässt das Gesicht oft geschwollen aussehen.'],['Weniger stark Gesalzenes','Chips, Fertigessen und Lieferessen halten Wasser im Körper. Am Abend fällt das am nächsten Morgen auf.'],['Genug trinken','Über den Tag verteilt, am besten Wasser.'],['Kein Alkohol','Er schwemmt auf und stört den Schlaf.']];
function look(){
 const l=L(),s=l.state(),ill=care(),cut=s==='ok'&&!ill;
 sheet('Gesicht und Körper','<div class="ln ca-look"><p>Nur im Gesicht abnehmen geht nicht. Wie markant es aussieht, liegt auch an deinen Genen.</p>'
  +(ill?warn('Bitte zuerst nachfragen','Du bist krank, schwanger, stillst oder nimmst Medikamente. Nimm nur ab, wenn dein Arzt einverstanden ist.')
   :s==='teen'?warn('Lass Diäten weg','Du wächst noch und dein Gesicht verändert sich von allein. Iss dich satt. Bewegung und Schlaf bringen dir jetzt am meisten.')
   :s==='slim'?warn('Du bist schon schlank','Weniger essen würde dich eher Muskeln kosten. Iss genug und werde im Training stärker.')
   :s==='none'?warn('Es fehlen noch Angaben','Trag zuerst Alter, Größe und Gewicht ein. Dann siehst du, was für dich passt.'):'')
  +'<h3>Das hilft</h3>'+rows([...(cut?[['Langsam Fett verlieren','Ein kleines Minus am Tag reicht. Dein Gesicht wird mit dem ganzen Körper schmaler.'],['Genug Protein und Krafttraining','So bleiben deine Muskeln.']]:[['Regelmäßig trainieren','Krafttraining macht deinen Körper straffer, auch ohne Diät.']]),['Viel gehen','Jeden Tag ein Spaziergang schont die Gelenke und tut dir gut.'],...SAME])
  +(cut?'<button type="button" class="m2-block" data-cut>'+(l.cutting()?'Zu deinem Cut':'Cut ansehen')+'</button>':'')+'<button type="button" class="secondary m2-block" data-salt>Salz von heute ansehen</button>'
  +'<h3>Lass das weg</h3>'+rows([['Fatburner und Hormone','Sie können Herz und Leber schaden.'],['Entwässerungstabletten und Detox-Tees','Du verlierst nur Wasser, kein Fett. Das kann den Kreislauf und das Herz belasten.'],['Crash-Diäten','Sie kosten Muskeln, und das Gewicht kommt meistens zurück.'],['Kaugeräte für den Kiefer','Sie verbrennen kein Fett und können den Kiefer überlasten.']])
  +(cut?'<h3>Wann sehe ich etwas?</h3><p>Oft nach 4 bis 6 Wochen ein wenig, nach 8 bis 12 Wochen deutlicher. Mach alle zwei Wochen ein Foto bei gleichem Licht.</p>':'')
  +'<button type="button" class="m2-link" data-iso>Ich nehme etwas gegen Akne</button><p class="m2-fine">Allgemeine Infos, keine medizinische Beratung. Ist dein Gesicht plötzlich oder stark geschwollen, geh zum Arzt. Wenn dich Essen oder dein Aussehen belastet, sprich mit jemandem, dem du vertraust.</p></div>',{tall:true});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-iso]'))iso();else if(e.target.closest('[data-look]'))look();});
window.mfitCare={iso,look};
window.mfitSearch?.commands?.push(['Gesicht und Körper','gesicht definiert lean face jawline kiefer schmal aufgedunsen geschwollen wasser body',look,'Ernährung'],['Isotretinoin','ciscutan isotretinoin akne medikament tabletten kapseln vitamin a roaccutan accutane',iso,'Ernährung']);
})();
